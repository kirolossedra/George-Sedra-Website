import { createHash } from 'node:crypto';

const COOKIE = '__Host-gs-admin';
// Digest of the registered administrator's normalized email. An optional server
// variable ADMIN_EMAIL replaces this initial allowlist without exposing it publicly.
const DEFAULT_ADMIN_DIGEST = '4a44d9739c9fd1e37172ec7b8e458f36571181d1adcf33e44174eaae4c59d7a2';
const env = (key) => globalThis.Netlify?.env?.get(key) ?? process.env[key];
const digest = (email) => createHash('sha256').update(email.trim().toLowerCase()).digest('hex');

function json(body, status = 200, cookie) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (cookie) headers['Set-Cookie'] = cookie;
  return Response.json(body, { status, headers });
}

function sessionCookie(token, maxAge) {
  return COOKIE + '=' + encodeURIComponent(token) + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + maxAge;
}

export function readToken(request) {
  const pair = request.headers.get('cookie')?.split(';').map((part) => part.trim()).find((part) => part.startsWith(COOKIE + '='));
  try { return pair ? decodeURIComponent(pair.slice(COOKIE.length + 1)) : ''; } catch { return ''; }
}

function isAdmin(user) {
  const configured = env('ADMIN_EMAIL')?.trim();
  const expected = configured ? digest(configured) : DEFAULT_ADMIN_DIGEST;
  return typeof user?.id === 'string' && !!user.id &&
    typeof user.email === 'string' && !!user.email_confirmed_at &&
    !user.is_anonymous && digest(user.email) === expected;
}

function publicAccount(user) {
  return {
    name: typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : 'Administrator',
    email: user.email,
    id: user.id,
    createdAt: user.created_at || null,
    lastSignIn: user.last_sign_in_at || null,
    confirmedAt: user.email_confirmed_at,
  };
}

async function authRequest(path, options = {}) {
  const base = (env('SUPABASE_URL') || env('VITE_SUPABASE_URL') || 'https://iypkacqllfggndltjkit.supabase.co').replace(/\/+$/, '');
  const key = env('SUPABASE_PUBLISHABLE_KEY') || env('VITE_SUPABASE_PUBLISHABLE_KEY') || 'sb_publishable_KiEOUuNX7kKmHMRTgIAufQ_vR3Sm6XE';
  return fetch(base + '/auth/v1/' + path, {
    ...options,
    headers: { apikey: key, Accept: 'application/json', ...options.headers },
    signal: AbortSignal.timeout(8000),
    redirect: 'error',
  });
}

export async function getAccount(token) {
  const response = await authRequest('user', { headers: { Authorization: 'Bearer ' + token } });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw Error('Auth service unavailable');
  const user = await response.json();
  return isAdmin(user) ? publicAccount(user) : null;
}

export default async function handler(request) {
  const method = request.method;
  if (!['GET', 'POST', 'DELETE'].includes(method)) return json({ error: 'Method not allowed.' }, 405);

  // Prevent cross-origin login/logout requests. Cookies are not readable by JS.
  if (method !== 'GET' && request.headers.get('origin') !== new URL(request.url).origin) {
    return json({ error: 'Request origin not allowed.' }, 403);
  }

  try {
    if (method === 'POST') {
      let input;
      try { input = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
      if (typeof input?.email !== 'string' || typeof input.password !== 'string' || !input.email.trim() || !input.password) {
        return json({ error: 'Enter your email and password.' }, 400);
      }
      const response = await authRequest('token?grant_type=password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: input.email.trim(), password: input.password }),
      });
      if (!response.ok) {
        if (response.status === 429) return json({ error: 'Too many attempts. Try again later.' }, 429);
        if (response.status >= 500) return json({ error: 'Authentication service unavailable. Try again.' }, 502);
        return json({ error: 'Sign-in failed. Check your credentials and confirm your email.' }, 401);
      }
      const session = await response.json();
      if (typeof session.access_token !== 'string' || !session.access_token) throw Error('Missing token');
      const account = await getAccount(session.access_token);
      if (!account) return json({ error: 'This account is not authorized for the admin panel.' }, 403);
      const maxAge = Math.min(3600, Number(session.expires_in) || 3600);
      return json({ account }, 200, sessionCookie(session.access_token, maxAge));
    }

    const token = readToken(request);
    if (method === 'DELETE') {
      if (token) {
        // Revoke the underlying refresh session where possible; always clear our cookie.
        try { await authRequest('logout?scope=local', { method: 'POST', headers: { Authorization: 'Bearer ' + token } }); } catch { /* local logout still succeeds */ }
      }
      return json({ signedOut: true }, 200, sessionCookie('', 0));
    }

    if (!token) return json({ error: 'Sign in to continue.' }, 401);
    const account = await getAccount(token);
    if (!account) return json({ error: 'Session expired or not authorized.' }, 401, sessionCookie('', 0));
    return json({ account });
  } catch {
    return json({ error: 'Could not reach Supabase. Try again.' }, 502);
  }
}
