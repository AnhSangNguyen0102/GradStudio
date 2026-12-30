import { config } from '../config.js';

// S3: allow only origins listed in CORS_ORIGIN; never send Access-Control-Allow-Origin: *
// and never echo an unlisted origin.
export function corsMiddleware(req, res, next) {
  const origin = req.headers.origin;
  const allowedOrigins = config.corsOrigins;

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.vary('Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type');
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  return next();
}
