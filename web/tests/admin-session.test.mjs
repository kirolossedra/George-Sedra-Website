import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../netlify/functions/admin-session.mjs';

test('admin session authenticates, rejects unauthorized users, verifies every protected request and signs out', async (t) => {
  const originalFetch = globalThis.fetch;
  const oldNetlify = globalThis.Netlify;
  const vars = { ADMIN_EMAIL: 'owner@example.test', SUPABASE_URL: 'https://example.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
  globalThis.Netlify = { env: { get: (key) => vars[key] } };
  t.after(() => { globalThis.fetch = originalFetch; globalThis.Netlify = oldNetlify; });

  let user = { id: 'admin-id', email: 'owner@example.test', email_confirmed_at: '2026-12-13T00:00:00Z', user_metadata: { full_name: 'George Sedra' } };
  let rejectToken = false;
  let logoutCalled = false;
  globalThis.fetch = async (url, options) => {
    assert.equal(options.headers.apikey, 'sb_publishable_test');
    if (url.includes('/token?')) {
      if (JSON.parse(options.body).password === 'wrong') return Response.json({}, { status: 400 });
      return Response.json({ access_token: 'test-token', expires_in: 3600, refresh_token: 'never-return-this' });
    }
    if (url.endsWith('/user')) {
      assert.equal(options.headers.Authorization, 'Bearer test-token');
      return rejectToken ? Response.json({}, { status: 401 }) : Response.json(user);
    }
    if (url.includes('/logout?')) { logoutCalled = true; return new Response(null, { status: 204 }); }
    throw Error('Unexpected request');
  };

  const origin = 'https://example.test';
  const url = origin + '/.netlify/functions/admin-session';
  const login = (password = 'test-password', from = origin) => handler(new Request(url, {
    method: 'POST', headers: { Origin: from, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'owner@example.test', password }),
  }));
  const get = (cookie) => handler(new Request(url, { headers: cookie ? { Cookie: cookie } : {} }));

  assert.equal((await get()).status, 401);
  assert.equal((await login('wrong')).status, 401);
  assert.equal((await login('test-password', 'https://unrelated.test')).status, 403);
  let result = await login();
  assert.equal(result.status, 200);
  const cookie = result.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly; Secure; SameSite=Strict/);
  const header = cookie.split(';')[0];
  const account = await result.json();
  assert.equal(account.account.email, 'owner@example.test');
  assert(!JSON.stringify(account).includes('test-token'));
  assert.equal((await get(header)).status, 200);

  user = { ...user, email: 'other@example.test', user_metadata: { full_name: 'George Sedra', role: 'admin' } };
  assert.equal((await login()).status, 403);
  assert.equal((await get(header)).status, 401);
  user = { ...user, email: 'owner@example.test', email_confirmed_at: null };
  assert.equal((await login()).status, 403);
  user = { ...user, email_confirmed_at: '2026-12-13T00:00:00Z' };
  rejectToken = true;
  assert.equal((await get(header)).status, 401);
  rejectToken = false;
  result = await handler(new Request(url, { method: 'DELETE', headers: { Origin: origin, Cookie: header } }));
  assert.equal(result.status, 200);
  assert.match(result.headers.get('set-cookie'), /Max-Age=0/);
  assert(logoutCalled);
});
