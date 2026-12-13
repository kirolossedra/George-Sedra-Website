import { getAccount, readToken } from './admin-session.mjs';

const env = (key) => globalThis.Netlify?.env?.get(key) ?? process.env[key];
const PAGE_SIZE = 12;
const MAX_PHOTO = 900000;
const MAX_BODY = 10000;
const MAX_REQUEST = 1250000;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const reply = (body, status = 200) => Response.json(body, { status, headers });

async function db(query, options = {}) {
  const base = (env('SUPABASE_URL') || env('VITE_SUPABASE_URL') || 'https://iypkacqllfggndltjkit.supabase.co').replace(/\/+$/, '');
  const secret = env('SUPABASE_SECRET_KEY') || env('SUPABASE_SERVICE_ROLE_KEY');
  if (!secret) throw Error('Missing server credentials');
  return fetch(base + '/rest/v1/gs_posts?' + new URLSearchParams(query), {
    ...options,
    headers: { apikey: secret, ...(!secret.startsWith('sb_secret_') ? { Authorization: 'Bearer ' + secret } : {}), ...options.headers },
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
}

function jpeg(value) {
  if (typeof value !== 'string' || value.length > 1200000 || !value.length) return null;
  const bytes = Buffer.from(value, 'base64');
  if (bytes.length < 5 || bytes.length > MAX_PHOTO || bytes.toString('base64') !== value) return null;
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff || bytes.at(-2) !== 0xff || bytes.at(-1) !== 0xd9) return null;
  return bytes;
}

export default async function handler(request) {
  const url = new URL(request.url);
  const method = request.method;
  const feed = url.searchParams.get('feed') ?? 'home';
  if (!['home', 'real-estate', 'engineering'].includes(feed)) return reply({ error: 'Invalid post feed.' }, 400);
  const scope = { feed: 'eq.' + feed };
  try {
    if (method === 'GET') {
      if (url.searchParams.has('photo')) {
        const id = url.searchParams.get('photo');
        if (!uuid.test(id)) return reply({ error: 'Invalid post.' }, 400);
        const result = await db({ ...scope, select: 'photo_base64', id: 'eq.' + id, limit: '1' });
        if (!result.ok) throw Error('Read failed');
        const [post] = await result.json();
        if (!post) return reply({ error: 'Post not found.' }, 404);
        const image = jpeg(post.photo_base64);
        if (!image) throw Error('Invalid stored photo');
        return new Response(image, { headers: { ...headers, 'Content-Type': 'image/jpeg', 'Content-Disposition': 'inline' } });
      }
      // Ordered pages keep the metadata request small; photos load independently.
      const page = Number(url.searchParams.get('page') ?? 0);
      if (!Number.isSafeInteger(page) || page < 0 || page > 100000) return reply({ error: 'Invalid page.' }, 400);
      const result = await db({ ...scope, select: 'id,body,created_at', order: 'created_at.desc,id.desc', offset: String(page * PAGE_SIZE), limit: String(PAGE_SIZE + 1) });
      if (!result.ok) throw Error('Read failed');
      const rows = await result.json();
      return reply({ posts: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE });
    }
    if (!['POST', 'PATCH', 'DELETE'].includes(method)) return reply({ error: 'Method not allowed.' }, 405);
    if (request.headers.get('origin') !== url.origin) return reply({ error: 'Request origin not allowed.' }, 403);
    const token = readToken(request);
    if (!token || !await getAccount(token)) return reply({ error: 'Sign in as an administrator.' }, 401);

    if (method === 'DELETE') {
      const id = url.searchParams.get('id') || '';
      if (!uuid.test(id)) return reply({ error: 'Invalid post.' }, 400);
      const result = await db({ ...scope, id: 'eq.' + id, select: 'id' }, { method: 'DELETE', headers: { Prefer: 'return=representation' } });
      if (!result.ok) throw Error('Delete failed');
      const deleted = await result.json();
      if (!deleted.length) return reply({ error: 'Post not found.' }, 404);
      return reply({ deleted: true });
    }
    const editId = method === 'PATCH' ? url.searchParams.get('id') || '' : null;
    if (editId !== null && !uuid.test(editId)) return reply({ error: 'Invalid post.' }, 400);
    if (Number(request.headers.get('content-length')) > MAX_REQUEST) return reply({ error: 'Photo is too large.' }, 413);
    const raw = await request.text();
    if (raw.length > MAX_REQUEST) return reply({ error: 'Post is too large.' }, 413);
    let input;
    try { input = JSON.parse(raw); } catch { return reply({ error: 'Invalid post.' }, 400); }
    const body = typeof input?.body === 'string' ? input.body.trim() : '';
    if (!body || body.length > MAX_BODY) return reply({ error: 'Enter the post text (up to 10,000 characters).' }, 400);
    if (method === 'POST' || input?.photo !== undefined) {
      if (!jpeg(input?.photo)) return reply({ error: 'Choose a valid JPEG photo under 900 KB.' }, 400);
    }
    if (method === 'PATCH') {
      const changes = { body, ...(input.photo !== undefined ? { photo_base64: input.photo } : {}) };
      const result = await db({ ...scope, id: 'eq.' + editId, select: 'id,body,created_at' }, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify(changes),
      });
      if (!result.ok) throw Error('Update failed');
      const [post] = await result.json();
      if (!post) return reply({ error: 'Post not found.' }, 404);
      return reply({ post });
    }
    const result = await db({ select: 'id,body,created_at' }, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ body, photo_base64: input.photo, feed }),
    });
    if (!result.ok) throw Error('Save failed');
    const [post] = await result.json();
    if (!post) throw Error('Missing saved post');
    return reply({ post }, 201);
  } catch {
    return reply({ error: method === 'GET' ? 'Could not load posts.' : 'Could not save the change. Refresh the posts before retrying.' }, 502);
  }
}
