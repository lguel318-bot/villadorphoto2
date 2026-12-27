import crypto from 'node:crypto';

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_PASSWORD_LENGTH = 128;

function setSecurityHeaders(res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

function getEnvPassword() {
  const raw = process.env.ADMIN_PASSWORD;
  return typeof raw === 'string' ? raw.trim() : '';
}

function getSigningKey(envPassword) {
  const secretOverride =
    typeof process.env.ADMIN_SESSION_SECRET === 'string'
      ? process.env.ADMIN_SESSION_SECRET.trim()
      : '';
  const base = secretOverride || envPassword;
  return crypto
    .createHash('sha256')
    .update(`villardo-admin-session:${base}`, 'utf8')
    .digest();
}

function verifyPassword(input, expected) {
  const a = crypto.createHash('sha256').update(input, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

function signToken(envPassword) {
  const exp = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = Buffer.from(JSON.stringify({ exp, nonce }), 'utf8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', getSigningKey(envPassword))
    .update(payload, 'utf8')
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresInMs: SESSION_TTL_MS };
}

function extractBearerToken(req) {
  const header = req.headers?.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = header.match(/^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/);
  return match ? match[1] : null;
}

function verifyToken(token, envPassword) {
  if (!token || !envPassword) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, providedSig] = parts;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSigningKey(envPassword))
      .update(payload, 'utf8')
      .digest('base64url');

    const a = Buffer.from(providedSig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    );
    return typeof decoded?.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function resolveAction(req) {
  const q = req.query?.action;
  if (typeof q === 'string' && q) return q.replace(/^\/+|\/+$/g, '');
  if (Array.isArray(q) && q.length > 0) return q.join('/');
  const pathname = (req.url || '').split('?')[0];
  const idx = pathname.indexOf('/api/admin/');
  if (idx !== -1) {
    return pathname.slice(idx + '/api/admin/'.length).replace(/\/+$/, '');
  }
  return '';
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return {};
}

export default async function handler(req, res) {
  setSecurityHeaders(res);

  const action = resolveAction(req);
  const method = (req.method || 'GET').toUpperCase();
  const envPassword = getEnvPassword();

  if (action === 'status' && method === 'GET') {
    if (!envPassword) {
      return res.status(200).json({ mode: 'unconfigured', authenticated: false });
    }
    const token = extractBearerToken(req);
    return res.status(200).json({
      mode: 'env',
      authenticated: verifyToken(token, envPassword),
    });
  }

  if (action === 'login' && method === 'POST') {
    if (!envPassword) {
      return res.status(503).json({
        error:
          'Configure a variável ADMIN_PASSWORD nas variáveis de ambiente da hospedagem para ativar o login.',
      });
    }

    const body = parseBody(req);
    const password =
      typeof body?.password === 'string' ? body.password.trim() : '';
    if (!password || password.length > MAX_PASSWORD_LENGTH) {
      return res.status(400).json({ error: 'Informe sua senha.' });
    }

    if (!verifyPassword(password, envPassword)) {
      return res.status(401).json({ error: 'Senha incorreta.' });
    }

    const session = signToken(envPassword);
    return res.status(200).json({
      token: session.token,
      expiresInMs: session.expiresInMs,
      mode: 'env',
    });
  }

  if (action === 'verify' && method === 'GET') {
    const token = extractBearerToken(req);
    if (!verifyToken(token, envPassword)) {
      return res.status(401).json({
        error: 'Sessão inválida ou expirada. Faça login novamente.',
      });
    }
    return res.status(200).json({ ok: true, mode: 'env' });
  }

  if (action === 'logout' && method === 'POST') {
    return res.status(200).json({ ok: true });
  }

  if (action === 'setup' && method === 'POST') {
    return res.status(403).json({
      error:
        'Defina a senha pela variável de ambiente ADMIN_PASSWORD nas configurações da hospedagem.',
    });
  }

  if (action === 'change-password' && method === 'POST') {
    const token = extractBearerToken(req);
    if (!verifyToken(token, envPassword)) {
      return res.status(401).json({
        error: 'Sessão inválida ou expirada. Faça login novamente.',
      });
    }
    return res.status(400).json({
      error:
        'Para alterar a senha neste ambiente, atualize a variável ADMIN_PASSWORD e publique novamente.',
    });
  }

  return res.status(404).json({ error: 'Rota não encontrada.' });
}
