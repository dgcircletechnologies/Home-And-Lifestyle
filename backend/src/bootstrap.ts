import { authConfig } from './auth/config';
import { NestFactory } from '@nestjs/core';
import { json } from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { AppModule } from './app.module';
import { readEnvironment } from './environment';
import { Errors } from './common/errors';
function parseOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return '';
  }
}

export function passesOriginAndCsrf(
  method: string,
  origin: string | undefined,
  csrf: string | undefined,
  allowedOrigins: string[],
  referer?: string,
  cookie?: string,
) {
  const csrfOk = ['GET', 'HEAD', 'OPTIONS'].includes(method) || csrf === '1';
  if (!csrfOk) return false;

  const hasOrigin = origin !== undefined && origin !== '';
  const hasReferer = referer !== undefined && referer !== '';
  if (hasOrigin || hasReferer) {
    if (hasOrigin && !allowedOrigins.includes(origin)) return false;
    if (hasReferer) {
      const refererOrigin = parseOrigin(referer);
      if (!refererOrigin || !allowedOrigins.includes(refererOrigin)) return false;
    }
    return true;
  }

  // Browser cookie requests must always include a valid Origin or Referer.
  if (cookie && cookie.trim().length > 0) return false;

  // Native mobile and stateless API clients without Origin, Referer, or Cookie are allowed.
  return true;
}
export async function createApp() {
  const env = readEnvironment();
  const auth = authConfig();
  const app = await NestFactory.create(AppModule, { bodyParser: false, logger: ['log', 'warn'] });
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.use((req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    const origin = req.headers.origin;
    const referer = req.headers.referer;
    const cookie = req.headers.cookie;
    const webhook = req.method === 'POST' && req.path === '/api/payments/razorpay/webhook';
    // Native app requests may omit Origin/Referer when no Cookie is sent. Browser origins/cookies remain restricted, and every write needs the custom CSRF header.
    if (!webhook && !passesOriginAndCsrf(req.method, origin, req.headers['x-csrf-protection'] as string | undefined, env.origins, referer, cookie)) {
      res.status(403).json({ error: { status: 403, message: 'Origin or CSRF check failed.' } }); return;
    }
    next();
  });
  app.enableCors({ origin: env.origins, credentials: true, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'X-CSRF-Protection', 'Authorization'] });
  app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: auth.ipLimit, skip: req => req.method === 'GET' || req.method === 'OPTIONS', standardHeaders: 'draft-8', legacyHeaders: false, message: { error: { status: 429, message: 'Too many attempts. Please try again later.' } } }));
  app.use(json({ limit: '128kb', verify: (req, _res, body) => { if (req.url?.split('?')[0] === '/api/payments/razorpay/webhook') (req as import('express').Request & { rawBody?: Buffer }).rawBody = Buffer.from(body); } }));
  app.useGlobalFilters(new Errors());
  app.enableShutdownHooks();
  return app;
}
