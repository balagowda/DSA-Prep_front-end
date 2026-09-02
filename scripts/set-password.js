import readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { read, update } from '../server/store.js';
import { hashPassword } from '../server/auth.js';

const rl = readline.createInterface({ input: stdin, output: stdout });
const current = await read('config', {});
const fallbackUser = current.admin?.username || 'admin';

const username = (await rl.question(`Username [${fallbackUser}]: `)).trim() || fallbackUser;
const password = (await rl.question('New password (min 6 chars): ')).trim();
rl.close();

if (password.length < 6) {
  console.error('Password must be at least 6 characters.');
  process.exit(1);
}

await update('config', (config) => ({
  ...config,
  admin: { username, ...hashPassword(password) }
}), {});
console.log(`Updated login for "${username}".`);
