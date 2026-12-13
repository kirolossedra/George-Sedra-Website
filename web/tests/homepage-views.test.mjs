import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../netlify/functions/homepage-views.mjs';

test('only homepage POST increments; GET reads current total; failed database is not counted as zero', async t => {
  const originalFetch = globalThis.fetch;
  const originalNetlify = globalThis.Netlify;
  const vars = { SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_test' };
  globalThis.Netlify = { env: { get: key => vars[key] } };
  t.after(() => { globalThis.fetch = originalFetch; globalThis.Netlify = originalNetlify; });
  let count = 0;
  globalThis.fetch = async (url, options) => {
    assert.equal(options.headers.apikey, 'sb_secret_test');
    if (url.endsWith('/rpc/gs_record_homepage_view')) {
      assert.equal(options.method, 'POST');
      return Response.json(++count);
    }
    assert.equal(options.method, 'GET');
    return Response.json([{ views: count }]);
  };
  const origin = 'https://example.test';
  const url = origin + '/.netlify/functions/homepage-views';
  const get = () => handler(new Request(url));
  const post = (from = origin) => handler(new Request(url, { method: 'POST', headers: { Origin: from } }));
  assert.deepEqual(await (await get()).json(), { views: 0 });
  assert.equal((await post('https://other.test')).status, 403);
  assert.deepEqual(await (await post()).json(), { views: 1 });
  assert.deepEqual(await (await post()).json(), { views: 2 });
  assert.deepEqual(await (await get()).json(), { views: 2 });
  globalThis.fetch = async () => Response.json({}, { status: 404 });
  assert.equal((await get()).status, 502);
  assert.equal((await post()).status, 502);
});
