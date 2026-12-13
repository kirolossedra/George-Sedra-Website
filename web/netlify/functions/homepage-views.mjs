const env = (key) => globalThis.Netlify?.env?.get(key) ?? process.env[key];
const reply = (body, status = 200) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});

export default async function handler(request) {
  if (!['GET', 'POST'].includes(request.method)) return reply({ error: 'Method not allowed.' }, 405);
  if (request.method === 'POST' && request.headers.get('origin') !== new URL(request.url).origin) {
    return reply({ error: 'Request origin not allowed.' }, 403);
  }
  const base = (env('SUPABASE_URL') || env('VITE_SUPABASE_URL') || 'https://iypkacqllfggndltjkit.supabase.co').replace(/\/+$/, '');
  const secret = env('SUPABASE_SECRET_KEY') || env('SUPABASE_SERVICE_ROLE_KEY');
  if (!secret) return reply({ error: 'Homepage view counter is not configured.' }, 503);
  const headers = { apikey: secret, Accept: 'application/json', ...(!secret.startsWith('sb_secret_') ? { Authorization: 'Bearer ' + secret } : {}) };

  try {
    const increment = request.method === 'POST';
    const response = await fetch(base + '/rest/v1/' + (increment ? 'rpc/gs_record_homepage_view' : 'gs_homepage_views?singleton=eq.true&select=views'), {
      method: increment ? 'POST' : 'GET',
      headers: { ...headers, ...(increment ? { 'Content-Type': 'application/json' } : {}) },
      ...(increment ? { body: '{}' } : {}),
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
    if (!response.ok) {
      return reply({ error: response.status === 404 ? 'Homepage views database migration has not been applied.' : 'Could not retrieve homepage views.' }, 502);
    }
    const data = await response.json();
    const views = increment ? data : data?.[0]?.views;
    if (!Number.isSafeInteger(views) || views < 0) return reply({ error: 'Invalid view count.' }, 502);
    return reply({ views });
  } catch {
    return reply({ error: 'Could not connect to the homepage view counter.' }, 502);
  }
}
