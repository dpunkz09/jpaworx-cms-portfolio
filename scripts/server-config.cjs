'use strict';
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { parseEnv } = require('node:util');
const { isIP } = require('node:net');

// Match Next.js's env-file priority for literal startup options. Read only
// server settings; do not inject credentials into the PM2 ecosystem object.
function resolveServerConfig({ cwd, mode = 'production', env = process.env }) {
  if (!['development', 'production'].includes(mode)) throw new Error('Invalid server mode.');
  const values = {};
  for (const name of ['.env', `.env.${mode}`, '.env.local', `.env.${mode}.local`]) {
    try {
      const parsed = parseEnv(readFileSync(join(cwd, name), 'utf8'));
      for (const key of ['PORT', 'BIND_HOST']) {
        if (Object.hasOwn(parsed, key)) values[key] = parsed[key];
      }
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  const rawPort = String(env.PORT ?? values.PORT ?? '3000').trim();
  const port = Number(rawPort);
  if (!/^\d+$/.test(rawPort) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535. Check your environment files.');
  }
  const host = String(env.BIND_HOST ?? values.BIND_HOST ?? '127.0.0.1').trim();
  if (!isIP(host) && !/^[a-zA-Z0-9][a-zA-Z0-9.-]*$/.test(host)) {
    throw new Error('BIND_HOST must be a valid hostname or IP address.');
  }
  return { port, host };
}
module.exports = { resolveServerConfig };
