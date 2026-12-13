import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../netlify/functions/site-content.mjs';
import defaults from '../src/content/defaults.json' with { type: 'json' };

test('content reads defaults, saves authenticated edits, and reads persisted changes', async (t) => {
  const originalFetch = globalThis.fetch;
  const previous = globalThis.Netlify;
  const vars = { ADMIN_EMAIL: 'owner@example.test', SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_test', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
  globalThis.Netlify = { env: { get: key => vars[key] } };
  t.after(() => { globalThis.fetch = originalFetch; globalThis.Netlify = previous; });
  let bucket = false;
  let saved = null;
  let authenticated = true;

  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/auth/v1/user')) {
      assert.equal(options.headers.Authorization, 'Bearer session');
      return authenticated ? Response.json({ id: 'owner-id', email: 'owner@example.test', email_confirmed_at: '2026-01-01' }) : Response.json({}, { status: 401 });
    }
    assert.equal(options.headers.apikey, 'sb_secret_test');
    if (url.endsWith('/storage/v1/bucket/gs-website-content')) return bucket ? Response.json({ public: false }) : Response.json({}, { status: 404 });
    if (url.endsWith('/storage/v1/bucket')) {
      assert.equal(JSON.parse(options.body).public, false);
      bucket = true;
      return Response.json({ name: 'gs-website-content' });
    }
    if (url.endsWith('/object/authenticated/gs-website-content/pages.json')) return saved ? Response.json(saved) : Response.json({ statusCode: '404' }, { status: 400 });
    if (url.endsWith('/object/gs-website-content/pages.json')) {
      assert.equal(options.headers['x-upsert'], 'true');
      assert(bucket);
      saved = JSON.parse(options.body);
      return Response.json({ Key: 'gs-website-content/pages.json' });
    }
    throw Error('Unexpected URL');
  };

  const origin = 'https://example.test';
  const url = origin + '/.netlify/functions/site-content';
  const get = () => handler(new Request(url));
  const put = (content, cookie = '__Host-gs-admin=session', from = origin) => handler(new Request(url, {
    method: 'PUT', headers: { Origin: from, Cookie: cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  }));
  assert.deepEqual((await (await get()).json()).content, defaults);
  const edit = { ...defaults, aboutTitle: 'Edited George Sedra, P.Eng.', extra: 'not public' };
  assert.equal((await put(edit, '')).status, 401);
  assert.equal((await put(edit, '__Host-gs-admin=session', 'https://other.test')).status, 403);
  authenticated = false;
  assert.equal((await put(edit)).status, 401);
  authenticated = true;
  assert.equal((await put({ aboutTitle: 'Incomplete' })).status, 400);
  assert.equal((await put(edit)).status, 200);
  const readback = (await (await get()).json()).content;
  assert.equal(readback.aboutTitle, edit.aboutTitle);
  assert.equal(readback.extra, undefined);
  assert.equal((await put({ ...defaults, homeTitle: 'Updated' })).status, 200);
  assert.equal((await (await get()).json()).content.homeTitle, 'Updated');
});
