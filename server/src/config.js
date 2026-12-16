import fs from 'node:fs';
import path from 'node:path';

// The only module that reads process.env. Every other module imports from here.
// Load .env from the current working directory when present (never overrides existing env vars).
const envFile = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export function requireJwtSecret(env = process.env) {
  const secret = typeof env.JWT_SECRET === 'string' ? env.JWT_SECRET.trim() : '';
  if (!secret) {
    throw new Error('Missing required environment variable: JWT_SECRET');
  }
  return secret;
}

export const config = {
  get port() {
    return Number(process.env.PORT) || 3001;
  },
  get databaseUrl() {
    return process.env.DATABASE_URL;
  },
  get jwtSecret() {
    return requireJwtSecret();
  },
  get corsOrigins() {
    const raw = typeof process.env.CORS_ORIGIN === 'string' ? process.env.CORS_ORIGIN : '';
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s !== '*');
  },
  get appNow() {
    return process.env.APP_NOW ? new Date(process.env.APP_NOW) : new Date();
  },
};
