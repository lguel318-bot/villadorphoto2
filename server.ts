import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import express, { type NextFunction, type Request, type Response } from 'express';

const scryptAsync = promisify(crypto.scrypt);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const AUTH_DIR = path.resolve(process.cwd(), 'data');
const AUTH_FILE = path.resolve(AUTH_DIR, 'admin-auth.json');
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 8;
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 128;

interface StoredCredential {
  salt: string;
  hash: string;
  updatedAt: string;
}

interface SessionEntry {
  expiresAt: number;
}

interface RateEntry {
  count: number;
  resetAt: number;
}

const sessions = new Map<string, SessionEntry>();
const failedAttempts = new Map<string, RateEntry>();

function cleanupExpired() {
  const now = Date.now();
  for (const [token, entry] of sessions.entries()) {
    if (entry.expiresAt <= now) {
      sessions.delete(token);
    }
  }
  for (const [ip, entry] of failedAttempts.entries()) {
    if (entry.resetAt <= now) {
      failedAttempts.delete(ip);
    }
  }
}

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  cleanupExpired();
  const entry = failedAttempts.get(ip);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    failedAttempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(ip: string) {
  const now = Date.now();
  const existing = failedAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    failedAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    existing.count += 1;
    failedAttempts.set(ip, existing);
  }
}

function clearFailedAttempts(ip: string) {
  failedAttempts.delete(ip);
}

function getEnvPassword(): string {
  const raw = process.env.ADMIN_PASSWORD;
  return typeof raw === 'string' ? raw.trim() : '';
}

function readStoredCredential(): StoredCredential | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredCredential>;
    if (
      typeof parsed.salt === 'string' &&
      parsed.salt.length >= 16 &&
      typeof parsed.hash === 'string' &&
      parsed.hash.length >= 32
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function getAuthMode(): 'env' | 'claimed' | 'setup' {
  if (getEnvPassword().length > 0) return 'env';
  if (readStoredCredential()) return 'claimed';
  return 'setup';
}

async function hashPassword(password: string): Promise<StoredCredential> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return {
    salt,
    hash: derived.toString('hex'),
    updatedAt: new Date().toISOString(),
  };
}

async function verifyPasswordAgainstHash(
  password: string,
  cred: StoredCredential
): Promise<boolean> {
  try {
    const derived = (await scryptAsync(password, cred.salt, 64)) as Buffer;
    const storedBuf = Buffer.from(cred.hash, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

function verifyPasswordAgainstEnv(password: string, envPass: string): boolean {
  const a = crypto.createHash('sha256').update(password, 'utf8').digest();
  const b = crypto.createHash('sha256').update(envPass, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = header.match(/^Bearer\s+([a-f0-9]{64})$/i);
  return match ? match[1] : null;
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  cleanupExpired();
  const entry = sessions.get(token);
  if (!entry) return false;
  if (entry.expiresAt <= Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function createSession(): { token: string; expiresInMs: number } {
  cleanupExpired();
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { expiresAt: Date.now() + SESSION_TTL_MS });
  return { token, expiresInMs: SESSION_TTL_MS };
}

function validatePasswordInput(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length < MIN_PASSWORD_LENGTH || trimmed.length > MAX_PASSWORD_LENGTH) {
    return null;
  }
  return trimmed;
}

function writeCredentialExclusive(cred: StoredCredential): boolean {
  fs.mkdirSync(AUTH_DIR, { recursive: true, mode: 0o700 });
  try {
    const fd = fs.openSync(AUTH_FILE, 'wx', 0o600);
    try {
      fs.writeFileSync(fd, JSON.stringify(cred, null, 2), 'utf8');
    } finally {
      fs.closeSync(fd);
    }
    return true;
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'EEXIST') return false;
    throw err;
  }
}

function writeCredentialAtomic(cred: StoredCredential) {
  fs.mkdirSync(AUTH_DIR, { recursive: true, mode: 0o700 });
  const tmpFile = path.resolve(
    AUTH_DIR,
    `.admin-auth.${crypto.randomBytes(6).toString('hex')}.tmp`
  );
  fs.writeFileSync(tmpFile, JSON.stringify(cred, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  fs.renameSync(tmpFile, AUTH_FILE);
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!isTokenValid(token)) {
    res.status(401).json({ error: 'Sessão inválida ou expirada. Faça login novamente.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use('/api/admin', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use('/api/admin', express.json({ limit: '16kb' }));

  // Check authentication status and whether first-run setup is needed
  app.get('/api/admin/status', (req, res) => {
    const mode = getAuthMode();
    const token = extractBearerToken(req);
    const authenticated = isTokenValid(token);
    res.json({ mode, authenticated });
  });

  // One-time bootstrap route: only works when ADMIN_PASSWORD env is unset and no hash exists
  app.post('/api/admin/setup', async (req, res) => {
    if (getAuthMode() !== 'setup') {
      res.status(403).json({
        error: 'A senha administrativa já foi configurada.',
      });
      return;
    }

    const password = validatePasswordInput(req.body?.password);
    if (!password) {
      res.status(400).json({
        error: `Escolha uma senha com pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
      });
      return;
    }

    try {
      const cred = await hashPassword(password);
      const created = writeCredentialExclusive(cred);
      if (!created) {
        res.status(409).json({
          error: 'A senha administrativa já foi configurada.',
        });
        return;
      }

      const session = createSession();
      res.status(201).json({
        token: session.token,
        expiresInMs: session.expiresInMs,
        mode: 'claimed',
      });
    } catch {
      res.status(500).json({ error: 'Não foi possível salvar a senha agora.' });
    }
  });

  // Login route with constant-time comparison and per-IP rate limiting
  app.post('/api/admin/login', async (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: 'Muitas tentativas incorretas. Aguarde alguns minutos e tente novamente.',
      });
      return;
    }

    const mode = getAuthMode();
    if (mode === 'setup') {
      res.status(409).json({
        error: 'Configure sua senha de acesso antes de entrar.',
      });
      return;
    }

    const rawPassword = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!rawPassword || rawPassword.length > MAX_PASSWORD_LENGTH) {
      res.status(400).json({ error: 'Informe sua senha.' });
      return;
    }

    let ok = false;
    if (mode === 'env') {
      ok = verifyPasswordAgainstEnv(rawPassword, getEnvPassword());
    } else {
      const stored = readStoredCredential();
      if (stored) {
        ok = await verifyPasswordAgainstHash(rawPassword, stored);
      }
    }

    if (!ok) {
      recordFailedAttempt(ip);
      res.status(401).json({ error: 'Senha incorreta.' });
      return;
    }

    clearFailedAttempts(ip);
    const session = createSession();
    res.json({
      token: session.token,
      expiresInMs: session.expiresInMs,
      mode,
    });
  });

  // Verify existing Bearer session token
  app.get('/api/admin/verify', requireAdminAuth, (_req, res) => {
    res.json({ ok: true, mode: getAuthMode() });
  });

  // Logout route invalidating current Bearer token
  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      sessions.delete(token);
    }
    res.json({ ok: true });
  });

  // Change password route (requires active session and current password)
  app.post('/api/admin/change-password', requireAdminAuth, async (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: 'Muitas tentativas incorretas. Aguarde alguns minutos.',
      });
      return;
    }

    const mode = getAuthMode();
    if (mode === 'env') {
      res.status(400).json({
        error:
          'A senha está definida nas variáveis de ambiente (ADMIN_PASSWORD). Atualize-a nas configurações do servidor.',
      });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword.trim() : '';
    const newPassword = validatePasswordInput(req.body?.newPassword);

    if (!currentPassword) {
      res.status(400).json({ error: 'Informe a senha atual.' });
      return;
    }
    if (!newPassword) {
      res.status(400).json({
        error: `A nova senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
      });
      return;
    }

    const stored = readStoredCredential();
    if (!stored) {
      res.status(409).json({ error: 'Nenhuma senha configurada.' });
      return;
    }

    const valid = await verifyPasswordAgainstHash(currentPassword, stored);
    if (!valid) {
      recordFailedAttempt(ip);
      res.status(401).json({ error: 'Senha atual incorreta.' });
      return;
    }

    try {
      const nextCred = await hashPassword(newPassword);
      writeCredentialAtomic(nextCred);
      clearFailedAttempts(ip);
      sessions.clear();
      const session = createSession();
      res.json({
        ok: true,
        token: session.token,
        expiresInMs: session.expiresInMs,
      });
    } catch {
      res.status(500).json({ error: 'Não foi possível alterar a senha.' });
    }
  });

  // Never allow direct HTTP access to the server-side auth directory
  app.use('/data', (_req, res) => {
    res.status(404).end();
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Rota não encontrada.' });
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Villardo Photo server running on http://localhost:${PORT}`);
  });
}

void startServer();
