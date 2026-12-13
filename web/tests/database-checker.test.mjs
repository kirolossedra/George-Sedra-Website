import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../netlify/functions/database-checker.mjs';

const request = new Request('https://example.test/.netlify/functions/database-checker');
test('database checker returns only a boolean, differentiates missing and failed checks', async (t) => {
  const previous = globalThis.Netlify;
  const originalFetch = globalThis.fetch;
  const vars = { SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_test' };
  globalThis.Netlify = { env: { get: (key) => vars[key] } };
  t.after(() => { globalThis.fetch = originalFetch; globalThis.Netlify = previous; });
  globalThis.fetch = async (url, options) => {
    assert.match(url, /\/auth\/v1\/admin\/users\?page=1&per_page=100$/);
    assert.equal(options.headers.apikey, 'sb_secret_test');
    return Response.json({ users: [{ id: 'example-id', email: 'private@example.test', user_metadata: { full_name: 'George Sedra' } }] });
  };
  assert.deepEqual(await (await handler(request)).json(), { saved: true });
  vars.ADMIN_CHECK_EMAIL = 'different@example.test';
  assert.deepEqual(await (await handler(request)).json(), { saved: false });
  vars.ADMIN_CHECK_EMAIL = 'PRIVATE@example.test';
  assert.deepEqual(await (await handler(request)).json(), { saved: true });
  globalThis.fetch = async () => Response.json({ users: [] });
  assert.deepEqual(await (await handler(request)).json(), { saved: false });
  globalThis.fetch = async () => new Response(null, { status: 401 });
  assert.equal((await handler(request)).status, 502);
  globalThis.fetch = async () => { throw Error('network'); };
  assert.equal((await handler(request)).status, 502);
  assert.equal((await handler(new Request(request.url, { method: 'POST' }))).status, 405);
});
