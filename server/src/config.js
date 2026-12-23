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

// APP_NOW without a time zone is studio time (Vietnam), not the time zone of the machine.
function parseStudioTime(value) {
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(value.slice(10));
  const withTime = value.length === 10 ? `${value}T00:00` : value;
  return new Date(hasZone ? value : `${withTime}+07:00`);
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
    return process.env.APP_NOW ? parseStudioTime(process.env.APP_NOW.trim()) : new Date();
  },
  get uploadDir() {
    const raw = typeof process.env.UPLOAD_DIR === 'string' ? process.env.UPLOAD_DIR.trim() : '';
    return path.resolve(process.cwd(), raw || './uploads');
  },
  get smtp() {
    return {
      host: typeof process.env.SMTP_HOST === 'string' ? process.env.SMTP_HOST.trim() : '',
      port: Number(process.env.SMTP_PORT) || 1025,
      user: typeof process.env.SMTP_USER === 'string' ? process.env.SMTP_USER.trim() : '',
      pass: typeof process.env.SMTP_PASS === 'string' ? process.env.SMTP_PASS : '',
      from:
        typeof process.env.MAIL_FROM === 'string' && process.env.MAIL_FROM.trim()
          ? process.env.MAIL_FROM.trim()
          : 'no-reply@gradstudio.test',
    };
  },
  get vnpay() {
    return {
      tmnCode: typeof process.env.VNP_TMN_CODE === 'string' ? process.env.VNP_TMN_CODE.trim() : '',
      hashSecret:
        typeof process.env.VNP_HASH_SECRET === 'string' ? process.env.VNP_HASH_SECRET.trim() : '',
      url:
        typeof process.env.VNP_URL === 'string' && process.env.VNP_URL.trim()
          ? process.env.VNP_URL.trim()
          : 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
      returnUrl:
        typeof process.env.VNP_RETURN_URL === 'string' && process.env.VNP_RETURN_URL.trim()
          ? process.env.VNP_RETURN_URL.trim()
          : 'http://localhost:4173/thanh-toan/ket-qua',
    };
  },
};
