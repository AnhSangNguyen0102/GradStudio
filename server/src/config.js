// The only module that reads process.env. Every other module imports from here.
// Rule-specific variables (JWT_SECRET, CORS_ORIGIN, UPLOAD_DIR, gateway, SMTP, APP_NOW)
// are added together with the test that requires them.

const env = process.env;

export const config = {
  port: Number(env.PORT) || 3001,
  databaseUrl: env.DATABASE_URL,
};
