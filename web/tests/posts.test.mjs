import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../netlify/functions/posts.mjs';

test('posts support public reads, admin-only publish/delete, pagination and photo retrieval', async (t) => {
  const oldFetch = globalThis.fetch;
  const oldNetlify = globalThis.Netlify;
  const vars = { ADMIN_EMAIL: 'owner@example.test', SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_test', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
  globalThis.Netlify = { env: { get: key => vars[key] } };
  t.after(() => { globalThis.fetch = oldFetch; globalThis.Netlify = oldNetlify; });
  const id = '12345678-1234-4321-8765-123456789abc';
  const realEstateId = '12345678-1234-4321-8765-123456789abd';
  const engineeringId = '12345678-1234-4321-8765-123456789abe';
  const photo = Buffer.from([0xff,0xd8,0xff,0xe0,0,0xff,0xd9]).toString('base64');
  const rows = [];
  let auth = true;
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/auth/v1/user')) {
      assert.equal(options.headers.Authorization, 'Bearer session');
      return auth ? Response.json({ id: 'owner-id', email: 'owner@example.test', email_confirmed_at: '2026-01-01' }) : Response.json({}, {status:401});
    }
    assert.equal(options.headers.apikey, 'sb_secret_test');
    const parsed = new URL(url);
    assert.equal(parsed.pathname, '/rest/v1/gs_posts');
    const fields = parsed.searchParams.get('select');
    if (options.method === 'POST') {
      const entry = JSON.parse(options.body);
      const entryId = { home: id, 'real-estate': realEstateId, engineering: engineeringId }[entry.feed];
      assert.ok(entryId);
      rows.push({ id: entryId, created_at: '2026-01-01T12:00:00Z', ...entry });
      return Response.json([{ id: entryId, body: entry.body, created_at: rows[0].created_at }], {status:201});
    }
    const inFeed = r => 'eq.' + r.feed === parsed.searchParams.get('feed');
    assert.ok(['eq.home', 'eq.real-estate', 'eq.engineering'].includes(parsed.searchParams.get('feed')));
    if (options.method === 'DELETE') {
      const index = rows.findIndex(r => inFeed(r) && 'eq.' + r.id === parsed.searchParams.get('id'));
      return Response.json(index < 0 ? [] : rows.splice(index, 1).map(r => ({id:r.id})));
    }
    if (fields === 'photo_base64') return Response.json(rows.filter(r => inFeed(r) && 'eq.' + r.id === parsed.searchParams.get('id')).map(r => ({photo_base64:r.photo_base64})));
    assert.equal(fields, 'id,body,created_at');
    assert.equal(parsed.searchParams.get('order'), 'created_at.desc,id.desc');
    const offset = Number(parsed.searchParams.get('offset'));
    return Response.json(rows.filter(inFeed).slice(offset, offset + Number(parsed.searchParams.get('limit'))).map(({id,body,created_at})=>({id,body,created_at})));
  };
  const base = 'https://example.test/.netlify/functions/posts';
  const req = (method = 'GET', query = '', body, cookie = '__Host-gs-admin=session', origin = 'https://example.test') => handler(new Request(base + query, { method, headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }));
  assert.deepEqual(await (await req()).json(), {posts:[],hasMore:false});
  assert.equal((await req('POST','',{body:'update',photo},'')).status,401);
  assert.equal((await req('DELETE','?id='+id,undefined,'')).status,401);
  assert.equal((await req('POST','',{body:'update',photo},'__Host-gs-admin=session','https://other.test')).status,403);
  auth = false;
  assert.equal((await req('POST','',{body:'update',photo})).status,401);
  auth = true;
  assert.equal((await req('POST','',{body:'',photo})).status,400);
  assert.equal((await req('POST','',{body:'update',photo:'PHN2Zz4='})).status,400);
  assert.equal((await req('POST','',{body:'update',photo})).status,201);
  assert.equal((await req('POST','?feed=real-estate',{body:'property',photo})).status,201);
  assert.equal((await req('GET','?feed=invalid')).status,400);
  assert.equal((await req('POST','?feed=real-estate',{body:'unauthorized',photo},'')).status,401);
  assert.equal((await req('DELETE','?feed=real-estate&id='+id)).status,404);
  assert.equal((await req('GET','?feed=real-estate&photo='+id)).status,404);
  assert.equal((await req('GET','?photo='+realEstateId)).status,404);
  assert.equal((await req('POST','?feed=engineering',{body:'project',photo})).status,201);
  assert.equal((await req('POST','?feed=engineering',{body:'unauthorized',photo},'')).status,401);
  assert.equal((await req('DELETE','?feed=engineering&id='+realEstateId)).status,404);
  assert.equal((await req('GET','?feed=engineering&photo='+id)).status,404);
  assert.equal((await req('GET','?feed=real-estate&photo='+engineeringId)).status,404);
  const engineering = await (await req('GET','?feed=engineering')).json();
  assert.equal(engineering.posts.length,1);
  assert.equal(engineering.posts[0].body,'project');
  const estate = await (await req('GET','?feed=real-estate')).json();
  assert.equal(estate.posts.length,1);
  assert.equal(estate.posts[0].body,'property');
  const list = await (await req()).json();
  assert.equal(list.posts.length,1);
  assert.equal(list.posts[0].body,'update');
  assert.equal(list.posts[0].photo_base64,undefined);
  const im = await req('GET','?photo='+id);
  assert.equal(im.headers.get('Content-Type'),'image/jpeg');
  assert.equal(Buffer.from(await im.arrayBuffer()).toString('base64'),photo);
  assert.equal((await req('GET','?photo=invalid')).status,400);
  assert.equal((await req('GET','?page=-1')).status,400);
  assert.equal((await req('GET','?page=1')).status,200);
  assert.equal((await req('DELETE','?id='+id)).status,200);
  assert.equal((await req('GET','?photo='+id)).status,404);
  assert.deepEqual(await (await req()).json(), {posts:[],hasMore:false});
  assert.equal((await req('DELETE','?id='+id)).status,404);
  assert.equal((await req('GET','?feed=real-estate&photo='+realEstateId)).status,200);
  assert.equal((await req('DELETE','?feed=real-estate&id='+realEstateId)).status,200);
  assert.deepEqual(await (await req('GET','?feed=real-estate')).json(), {posts:[],hasMore:false});
  assert.equal((await req('GET','?feed=engineering&photo='+engineeringId)).status,200);
  assert.equal((await req('DELETE','?feed=engineering&id='+engineeringId)).status,200);
  assert.deepEqual(await (await req('GET','?feed=engineering')).json(), {posts:[],hasMore:false});
});
