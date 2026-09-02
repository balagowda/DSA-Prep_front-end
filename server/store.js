import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_DIR = path.join(ROOT, 'data');

/**
 * Serialised per-file write queue. Every mutation reads the file, applies a
 * mutator, and writes the result atomically (tmp file + rename), so a crash
 * mid-write can never leave a half-written JSON file on disk.
 */
const queues = new Map();

function fileFor(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

export async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function read(name, fallback = []) {
  try {
    const raw = await fs.readFile(fileFor(name), 'utf8');
    return raw.trim() ? JSON.parse(raw) : fallback;
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    if (err instanceof SyntaxError) {
      throw new Error(`data/${name}.json is not valid JSON — fix or delete it`, { cause: err });
    }
    throw err;
  }
}

async function writeAtomic(name, value) {
  const target = fileFor(name);
  const tmp = `${target}.${process.pid}.tmp`;
  await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  await fs.rename(tmp, target);
}

/** Run `mutator(currentValue)` and persist whatever it returns. */
export function update(name, mutator, fallback = []) {
  const prev = queues.get(name) ?? Promise.resolve();
  const next = prev.then(async () => {
    const current = await read(name, fallback);
    const updated = await mutator(current);
    await writeAtomic(name, updated);
    return updated;
  });
  // Keep the chain alive even if this link rejects.
  queues.set(name, next.catch(() => {}));
  return next;
}

export async function writeIfMissing(name, value) {
  try {
    await fs.access(fileFor(name));
    return false;
  } catch {
    await writeAtomic(name, value);
    return true;
  }
}

export function newId() {
  return crypto.randomUUID();
}
