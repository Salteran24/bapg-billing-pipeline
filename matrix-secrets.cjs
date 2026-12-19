'use strict';
/**
 * Matrix secrets for the setup scripts. This repo is PUBLIC: never put a token
 * or a password back into a script.
 *
 * Reads the named value from the environment, else from ~/.secrets/matrix.env
 * (one KEY=value per line; MATRIX_SECRETS_FILE overrides the path). Names used:
 *   MATRIX_ADMIN_TOKEN       create-matrix-users.cjs, add-user-to-space.cjs
 *   MATRIX_ADMIN_PASSWORD    setup-matrix-room.cjs, force-join-all.cjs, matrix-setup.cjs
 *   MATRIX_DEFAULT_PASSWORD  create-matrix-users.cjs (first password for new staff)
 *   MATRIX_BOT_PASSWORD      setup-matrix-room.cjs
 * The denial notifier reads MATRIX_BOT_TOKEN and MATRIX_ROOM_ID from the same file.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const FILE = process.env.MATRIX_SECRETS_FILE || path.join(os.homedir(), '.secrets', 'matrix.env');
const fromFile = {};
try {
  for (const line of fs.readFileSync(FILE, 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const i = line.indexOf('=');
    if (i < 1) continue;
    fromFile[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
  }
} catch { /* no file: environment only */ }

module.exports = function secret(name) {
  const v = process.env[name] || fromFile[name];
  if (!v) {
    console.error(`Missing ${name}. Set it in the environment or add ${name}=... to ${FILE}`);
    process.exit(1);
  }
  return v;
};
