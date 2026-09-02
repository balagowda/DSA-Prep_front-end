import http from 'node:http';
import crypto from 'node:crypto';
import { read, update, ensureDataDir, writeIfMissing, newId, DATA_DIR } from './store.js';
import { hashPassword, verifyPassword, issueToken, verifyToken } from './auth.js';
import { DSA_TOPICS, SD_TOPICS, SD_CASES, SD_CATEGORIES, CASE_STEPS } from './seed.js';

const PORT = Number(process.env.API_PORT) || 8787;
const DEFAULT_USER = 'admin';
const DEFAULT_PASS = 'admin123';

/* ── Bootstrap ─────────────────────────────────────────────── */

async function bootstrap() {
  await ensureDataDir();

  const created = await writeIfMissing('config', {
    admin: { username: DEFAULT_USER, ...hashPassword(DEFAULT_PASS) },
    secret: crypto.randomBytes(32).toString('hex')
  });

  await writeIfMissing('profile', {
    name: 'Admin',
    email: '',
    role: 'Software Engineer',
    bio: '',
    profilePic: ''
  });
  await writeIfMissing('topics', DSA_TOPICS.map((name) => ({ id: newId(), name })));
  await writeIfMissing('problems', []);
  await writeIfMissing('notes', []);
  await writeIfMissing('sd-topics', SD_TOPICS);
  await writeIfMissing('sd-cases', SD_CASES);
  await writeIfMissing('sd-notes', []);

  if (created) {
    console.log(`\n  Created data/config.json with the default login:`);
    console.log(`    username: ${DEFAULT_USER}`);
    console.log(`    password: ${DEFAULT_PASS}`);
    console.log(`  Change it from the Profile page, or run: npm run set-password\n`);
  }
}

/* ── HTTP plumbing ─────────────────────────────────────────── */

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Wrapper for handlers that need a non-200 status. Stored records carry their
 *  own `status` field, so the status code can't be inferred from the payload. */
class Reply {
  constructor(status, body) {
    this.status = status;
    this.body = body;
  }
}

function send(res, status, body) {
  if (body === undefined || body === null) {
    res.writeHead(204).end();
    return;
  }
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload)
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      // Profile pictures arrive as base64 data URLs, so allow a generous cap.
      if (size > 8 * 1024 * 1024) {
        reject(new HttpError(413, 'Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new HttpError(400, 'Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

/* ── Routes ────────────────────────────────────────────────── */

const routes = [];
const route = (method, pattern, handler, opts = {}) =>
  routes.push({ method, pattern, handler, auth: opts.auth !== false });

async function secret() {
  const config = await read('config', {});
  return config.secret;
}

/**
 * Generic CRUD for a collection file. Every stored record keeps its `id`;
 * updates merge over the existing record so partial payloads are safe.
 */
function collection(name, path) {
  route('GET', new RegExp(`^${path}$`), () => read(name, []));

  route('POST', new RegExp(`^${path}$`), async (ctx) => {
    const record = { ...ctx.body, id: ctx.body.id || newId() };
    await update(name, (items) => [...items, record]);
    return new Reply(201, record);
  });

  route('PUT', new RegExp(`^${path}/([^/]+)$`), async (ctx) => {
    const id = decodeURIComponent(ctx.params[0]);
    let updated = null;
    await update(name, (items) => items.map((item) => {
      if (item.id !== id) return item;
      updated = { ...item, ...ctx.body, id };
      return updated;
    }));
    if (!updated) throw new HttpError(404, `No ${name} record with id ${id}`);
    return updated;
  });

  route('DELETE', new RegExp(`^${path}/([^/]+)$`), async (ctx) => {
    const id = decodeURIComponent(ctx.params[0]);
    await update(name, (items) => items.filter((item) => item.id !== id));
    return new Reply(204, null);
  });
}

/* Auth */
route('POST', /^\/api\/auth\/login$/, async (ctx) => {
  const config = await read('config', {});
  const { username, password } = ctx.body;
  const admin = config.admin || {};
  const profile = await read('profile', {});

  const identifier = String(username || '').trim().toLowerCase();
  const matchesUser =
    identifier === String(admin.username || '').toLowerCase() ||
    (profile.email && identifier === String(profile.email).toLowerCase());

  if (!matchesUser || !password || !verifyPassword(password, admin.salt, admin.hash)) {
    throw new HttpError(401, 'Incorrect username or password.');
  }
  return {
    token: issueToken(admin.username, config.secret),
    user: { username: admin.username, ...profile }
  };
}, { auth: false });

/* Metadata the System Design pages render from */
route('GET', /^\/api\/meta$/, async () => ({
  categories: SD_CATEGORIES,
  caseSteps: CASE_STEPS
}), { auth: false });

/* Profile */
route('GET', /^\/api\/profile$/, async () => {
  const [profile, config] = await Promise.all([read('profile', {}), read('config', {})]);
  return { username: config.admin?.username, ...profile };
});

route('PUT', /^\/api\/profile$/, async (ctx) => {
  const patch = { ...ctx.body };
  delete patch.username; // the sign-in username is not editable here
  const updated = await update('profile', (current) => ({ ...current, ...patch }), {});
  const config = await read('config', {});
  return { username: config.admin?.username, ...updated };
});

route('PUT', /^\/api\/profile\/password$/, async (ctx) => {
  const { currentPassword, newPassword } = ctx.body;
  const config = await read('config', {});
  if (!verifyPassword(currentPassword || '', config.admin.salt, config.admin.hash)) {
    throw new HttpError(400, 'Current password is incorrect.');
  }
  if (!newPassword || newPassword.length < 6) {
    throw new HttpError(400, 'New password must be at least 6 characters.');
  }
  await update('config', (current) => ({
    ...current,
    admin: { ...current.admin, ...hashPassword(newPassword) }
  }), {});
  return { ok: true };
});

/* DSA topics are addressed by name, and renaming one has to rewrite every
   problem and note that references it — so they get bespoke handlers. */
route('GET', /^\/api\/topics$/, () => read('topics', []));

route('POST', /^\/api\/topics$/, async (ctx) => {
  const name = String(ctx.body.name || '').trim();
  if (!name) throw new HttpError(400, 'Topic name is required.');
  const record = { id: newId(), name };
  await update('topics', (items) => {
    if (items.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
      throw new HttpError(409, `Topic "${name}" already exists.`);
    }
    return [...items, record];
  });
  return new Reply(201, record);
});

route('PUT', /^\/api\/topics\/([^/]+)$/, async (ctx) => {
  const from = decodeURIComponent(ctx.params[0]);
  const to = String(ctx.query.get('newName') || ctx.body.name || '').trim();
  if (!to) throw new HttpError(400, 'New topic name is required.');

  await update('topics', (items) => items.map((t) => (t.name === from ? { ...t, name: to } : t)));
  await update('problems', (items) => items.map((problem) => {
    if (!(problem.tags || []).includes(from)) return problem;
    const descriptions = { ...(problem.descriptions || {}) };
    if (from in descriptions) {
      descriptions[to] = descriptions[from];
      delete descriptions[from];
    }
    return { ...problem, tags: problem.tags.map((t) => (t === from ? to : t)), descriptions };
  }));
  await update('notes', (items) =>
    items.map((note) => (note.topic === from ? { ...note, topic: to } : note)));

  return { name: to };
});

route('DELETE', /^\/api\/topics\/([^/]+)$/, async (ctx) => {
  const name = decodeURIComponent(ctx.params[0]);
  await update('topics', (items) => items.filter((t) => t.name !== name));
  await update('problems', (items) => items.map((problem) => ({
    ...problem,
    tags: (problem.tags || []).filter((t) => t !== name)
  })));
  return new Reply(204, null);
});

collection('problems', '/api/problems');
collection('notes', '/api/notes');
collection('sd-topics', '/api/sd/topics');
collection('sd-cases', '/api/sd/cases');
collection('sd-notes', '/api/sd/notes');

/* ── Dispatch ──────────────────────────────────────────────── */

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization'
    }).end();
    return;
  }
  res.setHeader('Access-Control-Allow-Origin', '*');

  const match = routes.find(
    (r) => r.method === req.method && r.pattern.test(url.pathname)
  );

  if (!match) {
    send(res, 404, { message: `No route for ${req.method} ${url.pathname}` });
    return;
  }

  try {
    if (match.auth) {
      const header = req.headers.authorization || '';
      const token = header.startsWith('Bearer ') ? header.slice(7) : '';
      if (!verifyToken(token, await secret())) {
        throw new HttpError(401, 'Session expired — please sign in again.');
      }
    }

    const body = ['POST', 'PUT'].includes(req.method) ? await readBody(req) : {};
    const params = url.pathname.match(match.pattern).slice(1);
    const result = await match.handler({ body, params, query: url.searchParams });

    if (result instanceof Reply) {
      send(res, result.status, result.body);
    } else {
      send(res, 200, result);
    }
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(`${req.method} ${url.pathname} failed:`, err);
    send(res, status, { message: err.message || 'Internal server error' });
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n  Port ${PORT} is already in use.`);
    console.error('  PrepDeck is probably already running in another terminal.');
    console.error('  Close it, or find and stop the process:');
    console.error(`    lsof -nP -iTCP:${PORT} -sTCP:LISTEN`);
    console.error(`  Or run this copy on a different port:`);
    console.error(`    API_PORT=${PORT + 1} npm run dev\n`);
    process.exit(1);
  }
  console.error('  The API server failed to start:', err.message);
  process.exit(1);
});

await bootstrap();
server.listen(PORT, () => {
  console.log(`  API   http://localhost:${PORT}/api`);
  console.log(`  Data  ${DATA_DIR}`);
});
