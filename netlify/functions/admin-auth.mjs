import crypto from 'node:crypto';

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_PASSWORD_LENGTH = 128;
const MAX_BODY_BYTES = 16 * 1024;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  });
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
  const header = req.headers.get('authorization');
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

async function readJsonBody(req) {
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    throw new Error('PAYLOAD_TOO_LARGE');
  }
  if (!raw) return {};
  return JSON.parse(raw);
}

function extractAction(pathname) {
  const markers = ['/.netlify/functions/admin-auth/', '/api/admin/'];
  for (const marker of markers) {
    const idx = pathname.indexOf(marker);
    if (idx !== -1) {
      return pathname.slice(idx + marker.length).replace(/\/+$/, '');
    }
  }
  return pathname.replace(/^\/+|\/+$/g, '');
}

export default async function handler(req) {
  const url = new URL(req.url);
  const action = extractAction(url.pathname);
  const envPassword = getEnvPassword();
  const method = req.method.toUpperCase();

  if (action === 'status' && method === 'GET') {
    if (!envPassword) {
      return jsonResponse({ mode: 'unconfigured', authenticated: false });
    }
    const token = extractBearerToken(req);
    return jsonResponse({
      mode: 'env',
      authenticated: verifyToken(token, envPassword),
    });
  }

  if (action === 'login' && method === 'POST') {
    if (!envPassword) {
      return jsonResponse(
        {
          error:
            'Configure a variável ADMIN_PASSWORD na Netlify para ativar o login.',
        },
        503
      );
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return jsonResponse({ error: 'Requisição inválida.' }, 400);
    }

    const password =
      typeof body?.password === 'string' ? body.password.trim() : '';
    if (!password || password.length > MAX_PASSWORD_LENGTH) {
      return jsonResponse({ error: 'Informe sua senha.' }, 400);
    }

    if (!verifyPassword(password, envPassword)) {
      return jsonResponse({ error: 'Senha incorreta.' }, 401);
    }

    const session = signToken(envPassword);
    return jsonResponse({
      token: session.token,
      expiresInMs: session.expiresInMs,
      mode: 'env',
    });
  }

  if (action === 'verify' && method === 'GET') {
    const token = extractBearerToken(req);
    if (!verifyToken(token, envPassword)) {
      return jsonResponse(
        { error: 'Sessão inválida ou expirada. Faça login novamente.' },
        401
      );
    }
    return jsonResponse({ ok: true, mode: 'env' });
  }

  if (action === 'logout' && method === 'POST') {
    return jsonResponse({ ok: true });
  }

  if (action === 'setup' && method === 'POST') {
    return jsonResponse(
      {
        error:
          'Na Netlify, defina a senha pela variável de ambiente ADMIN_PASSWORD nas configurações do site.',
      },
      403
    );
  }

  if (action === 'change-password' && method === 'POST') {
    const token = extractBearerToken(req);
    if (!verifyToken(token, envPassword)) {
      return jsonResponse(
        { error: 'Sessão inválida ou expirada. Faça login novamente.' },
        401
      );
    }
    return jsonResponse(
      {
        error:
          'Na Netlify, altere a senha atualizando a variável ADMIN_PASSWORD e publicando novamente.',
      },
      400
    );
  }

  return jsonResponse({ error: 'Rota não encontrada.' }, 404);
}
