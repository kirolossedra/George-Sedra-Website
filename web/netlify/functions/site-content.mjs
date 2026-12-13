import defaults from '../../src/content/defaults.json' with { type: 'json' };
import { getAccount, readToken } from './admin-session.mjs';

const BUCKET = 'gs-website-content';
const FILE = BUCKET + '/pages.json';
const env = (key) => globalThis.Netlify?.env?.get(key) ?? process.env[key];
const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

function normalize(value, fillDefaults = false) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const content = {};
  for (const key of Object.keys(defaults)) {
    const text = value[key] ?? (fillDefaults ? defaults[key] : undefined);
    if (typeof text !== 'string' || !text.trim() || text.length > 4000) return null;
    content[key] = text.trim();
  }
  return content;
}

async function storage(path, options = {}) {
  const base = (env('SUPABASE_URL') || env('VITE_SUPABASE_URL') || 'https://iypkacqllfggndltjkit.supabase.co').replace(/\/+$/, '');
  const secret = env('SUPABASE_SECRET_KEY') || env('SUPABASE_SERVICE_ROLE_KEY');
  if (!secret) throw Error('Supabase server key is not configured.');
  const headers = { apikey: secret, ...(!secret.startsWith('sb_secret_') ? { Authorization: 'Bearer ' + secret } : {}), ...options.headers };
  return fetch(base + '/storage/v1/' + path, { ...options, headers, redirect: 'error', signal: AbortSignal.timeout(8000) });
}

async function missing(response) {
  if (response.status === 404) return true;
  // Some Storage API versions encode a missing object as a 400 with a 404 body.
  if (response.status !== 400) return false;
  const body = await response.clone().json().catch(() => ({}));
  return String(body.statusCode) === '404' || ['NoSuchKey', 'NoSuchBucket', 'NotFound', 'BucketNotFound'].includes(body.code || body.error);
}

async function ensureBucket() {
  let result = await storage('bucket/' + BUCKET);
  if (await missing(result)) {
    const created = await storage('bucket', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: BUCKET, name: BUCKET, public: false }) });
    if (!created.ok && created.status !== 409 && created.status !== 400) throw Error('Could not create content storage.');
    result = await storage('bucket/' + BUCKET);
  }
  if (!result.ok) throw Error('Could not access content storage.');
  const bucket = await result.json();
  if (bucket.public !== false) throw Error('Content storage must be private.');
}

export default async function handler(request) {
  try {
    if (request.method === 'GET') {
      const result = await storage('object/authenticated/' + FILE);
      if (await missing(result)) return reply({ content: defaults });
      if (!result.ok) return reply({ error: 'Could not read saved website content.' }, 502);
      const content = normalize(await result.json(), true);
      return content ? reply({ content }) : reply({ error: 'Saved website content is invalid.' }, 502);
    }

    if (request.method !== 'PUT') return reply({ error: 'Method not allowed.' }, 405);
    if (request.headers.get('origin') !== new URL(request.url).origin) return reply({ error: 'Request origin not allowed.' }, 403);
    const token = readToken(request);
    if (!token || !await getAccount(token)) return reply({ error: 'Sign in as an administrator to save changes.' }, 401);
    const body = await request.json().catch(() => null);
    const content = normalize(body?.content);
    if (!content) return reply({ error: 'Complete all fields before saving.' }, 400);

    await ensureBucket();
    const result = await storage('object/' + FILE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-upsert': 'true', 'Cache-Control': 'no-cache' },
      body: JSON.stringify(content),
    });
    if (!result.ok) return reply({ error: 'Supabase could not save the website content.' }, 502);
    return reply({ content, saved: true });
  } catch {
    return reply({ error: 'Could not connect to Supabase content storage.' }, 502);
  }
}
