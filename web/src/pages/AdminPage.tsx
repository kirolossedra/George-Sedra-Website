import { useEffect, useState, type FormEvent } from 'react';
import ContentEditor from '../components/ContentEditor';
import HomepageViews from '../components/HomepageViews';
import Posts from '../components/Posts';

type Account = { name: string; email: string; id: string; createdAt: string | null; lastSignIn: string | null; confirmedAt: string };
const endpoint = '/.netlify/functions/admin-session';
function date(value: string | null) {
  return value && !Number.isNaN(Date.parse(value)) ? new Date(value).toLocaleString() : 'Not available';
}

export default function AdminPage() {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);

  async function refresh() {
    setBusy(true);
    setError('');
    setChecked(false);
    try {
      const res = await fetch(endpoint, { cache: 'no-store' });
      const data = await res.json();
      if (res.status === 401) setAccount(null);
      else if (!res.ok || !data.account) {
        setAccount(null);
        setError(data.error || 'Could not verify your session.');
      } else {
        setAccount(data.account);
        setChecked(true);
      }
    } catch {
      setAccount(null);
      setError('Could not connect to the admin service.');
    } finally {
      setLoading(false);
      setBusy(false);
    }
  }

  useEffect(() => { void refresh(); }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setBusy(true);
    setError('');
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: fields.get('email'), password: fields.get('password') }) });
      const data = await res.json();
      if (!res.ok || !data.account) { setError(data.error || 'Sign-in failed.'); return; }
      form.reset();
      setAccount(data.account);
      setChecked(true);
    } catch { setError('Could not connect to the admin service.'); }
    finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(endpoint, { method: 'DELETE' });
      if (!res.ok) throw Error('Sign-out failed');
      setAccount(null);
      setChecked(false);
    } catch { setError('Could not sign out. Please try again.'); }
    finally { setBusy(false); }
  }

  return (
    <section className="page-section" aria-labelledby="admin-title">
      <div className="container px-4 px-lg-5">
        {loading ? <p className="text-center" role="status">Checking session…</p> : !account ? (
          <div className="row justify-content-center">
            <div className="col-lg-6 col-xl-5">
              <h1 className="text-center" id="admin-title">Admin Login</h1>
              <hr className="divider mb-5" />
              <form onSubmit={signIn}>
                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                <div className="form-floating mb-3">
                  <input className="form-control" id="admin-email" name="email" type="email" autoComplete="username" placeholder="Email address" required />
                  <label htmlFor="admin-email">Email address</label>
                </div>
                <div className="form-floating mb-4">
                  <input className="form-control" id="admin-password" name="password" type="password" autoComplete="current-password" placeholder="Password" required />
                  <label htmlFor="admin-password">Password</label>
                </div>
                <button className="btn btn-primary btn-xl w-100" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
              </form>
            </div>
          </div>
        ) : (
          <>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-5">
              <div><h1 id="admin-title" className="mb-1">Admin Panel</h1><p className="text-muted mb-0">Welcome, {account.name}.</p></div>
              <button className="btn btn-outline-primary rounded-pill px-4" type="button" disabled={busy} onClick={signOut}>Sign out</button>
            </div>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <div className="row g-4">
              <div className="col-lg-7">
                <section className="border rounded-4 p-4 h-100" aria-labelledby="account-title">
                  <h2 className="h4 mb-4" id="account-title">Administrator account</h2>
                  <dl className="mb-0">
                    <dt>Name</dt><dd>{account.name}</dd>
                    <dt>Email</dt><dd className="text-break">{account.email}</dd>
                    <dt>Email confirmed</dt><dd>{date(account.confirmedAt)}</dd>
                    <dt>Last sign-in</dt><dd>{date(account.lastSignIn)}</dd>
                    <dt>Registered</dt><dd className="mb-0">{date(account.createdAt)}</dd>
                  </dl>
                </section>
              </div>
              <div className="col-lg-5">
                <section className="border rounded-4 p-4 h-100" aria-labelledby="database-title">
                  <h2 className="h4 mb-3" id="database-title">Database</h2>
                  <p>Supabase Authentication</p>
                  <div role="status" className={checked ? 'alert alert-success' : 'alert alert-secondary'}>
                    {checked ? 'Connected · Account verified' : 'Checking connection…'}
                  </div>
                  <button className="btn btn-primary rounded-pill px-4" type="button" onClick={refresh} disabled={busy}>{busy ? 'Checking…' : 'Check connection'}</button>
                </section>
              </div>
            </div>
            <HomepageViews admin />
            <Posts admin />
            <Posts admin feed="real-estate" />
            <Posts admin feed="engineering" />
            <ContentEditor />
          </>
        )}
      </div>
    </section>
  );
}
