// Temporary, read-only registration check. Never return user records or credentials.
const reply = (body, status = 200) => Response.json(body, {
  status,
  headers: { 'Cache-Control': 'no-store' },
});

export default async function handler(request) {
  if (request.method !== 'GET') return reply({ error: 'Method not allowed.' }, 405);

  const env = (key) => globalThis.Netlify?.env?.get(key) ?? process.env[key];
  const base = (env('SUPABASE_URL') || env('VITE_SUPABASE_URL') || 'https://iypkacqllfggndltjkit.supabase.co').replace(/\/+$/, '');
  const secret = env('SUPABASE_SECRET_KEY') || env('SUPABASE_SERVICE_ROLE_KEY');
  if (!secret) return reply({ error: 'Supabase server key is not configured for Functions.' }, 503);

  const expectedEmail = env('ADMIN_CHECK_EMAIL')?.trim().toLowerCase();
  const expectedName = 'george sedra';
  const headers = { apikey: secret, Accept: 'application/json' };
  if (!secret.startsWith('sb_secret_')) headers.Authorization = 'Bearer ' + secret;

  try {
    // Read actual stored Auth records, including accounts awaiting email confirmation.
    // The endpoint cannot be used to query arbitrary emails or return private user data.
    for (let page = 1; page <= 10; page++) {
      const response = await fetch(base + '/auth/v1/admin/users?page=' + page + '&per_page=100', {
        headers,
        signal: AbortSignal.timeout(5000),
        redirect: 'error',
      });
      if (!response.ok) {
        return reply({ error: 'Supabase rejected the database check (HTTP ' + response.status + ').' }, 502);
      }
      const result = await response.json();
      if (!Array.isArray(result.users)) return reply({ error: 'Supabase returned an unexpected response.' }, 502);

      const found = result.users.some((user) => {
        if (typeof user?.id !== 'string' || !user.id || user.is_anonymous) return false;
        if (expectedEmail) return typeof user.email === 'string' && user.email.trim().toLowerCase() === expectedEmail;
        const name = user.user_metadata?.full_name;
        return typeof name === 'string' && name.trim().toLowerCase() === expectedName;
      });
      if (found) return reply({ saved: true });
      if (result.users.length < 100) return reply({ saved: false });
    }
    return reply({ error: 'The account search could not be completed.' }, 503);
  } catch {
    return reply({ error: 'Could not reach Supabase. Try again.' }, 502);
  }
}
