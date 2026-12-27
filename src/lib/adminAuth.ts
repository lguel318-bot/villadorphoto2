export type AdminAuthMode = 'env' | 'claimed' | 'setup' | 'unconfigured';

export interface AdminStatusResponse {
  mode: AdminAuthMode;
  authenticated: boolean;
}

export interface AdminSessionResponse {
  token: string;
  expiresInMs: number;
  mode: AdminAuthMode;
}

async function parseError(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: unknown };
    return typeof data.error === 'string' && data.error ? data.error : fallback;
  } catch {
    return fallback;
  }
}

async function readJsonOrThrow<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Este endereço foi publicado sem o servidor de autenticação. Na Vercel ou Netlify, conecte o repositório e defina ADMIN_PASSWORD em Environment Variables.'
    );
  }
  return (await res.json()) as T;
}

export async function fetchAdminStatus(
  token: string | null
): Promise<AdminStatusResponse> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch('/api/admin/status', {
    method: 'GET',
    headers,
    cache: 'no-store',
  });
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error(
        'Este endereço foi publicado sem o servidor de autenticação. Na Vercel ou Netlify, conecte o repositório e defina ADMIN_PASSWORD em Environment Variables.'
      );
    }
    throw new Error(await parseError(res, 'Não foi possível verificar o acesso.'));
  }
  return readJsonOrThrow<AdminStatusResponse>(res);
}

export async function setupAdminPassword(
  password: string
): Promise<AdminSessionResponse> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Não foi possível criar a senha.'));
  }
  return (await res.json()) as AdminSessionResponse;
}

export async function loginAdmin(password: string): Promise<AdminSessionResponse> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Senha incorreta.'));
  }
  return (await res.json()) as AdminSessionResponse;
}

export async function logoutAdmin(token: string | null): Promise<void> {
  if (!token) return;
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
  } catch {
    // Ignore network errors when clearing local session state
  }
}

export async function changeAdminPassword(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<{ token: string; expiresInMs: number }> {
  const res = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Não foi possível alterar a senha.'));
  }
  return (await res.json()) as { token: string; expiresInMs: number };
}
