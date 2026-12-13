import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

export default function RegisterAdminPage() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = String(fields.get('password'));
    if (password !== fields.get('confirmPassword')) {
      setError('Passwords do not match.');
      return;
    }
    setPending(true);
    setError('');
    try {
      const base = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
      const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      if (!base || !key) {
        setError('Supabase environment variables are missing from the frontend build.');
        return;
      }
      const response = await fetch(base + '/auth/v1/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: key },
        body: JSON.stringify({ email: fields.get('email'), password, data: { full_name: fields.get('name') } }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.msg || result.message || result.error_description || 'Registration failed.');
        return;
      }
      if (!(result.user?.id || result.id)) throw new Error('Unexpected response');
      form.reset();
      setCreated(true);
    } catch {
      setError('Could not connect to Supabase. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="page-section" aria-labelledby="register-title">
      <div className="container px-4 px-lg-5">
        <div className="row justify-content-center">
          <div className="col-lg-6">
            <h1 className="mt-0 text-center" id="register-title">Register Admin</h1>
            <hr className="divider mb-5" />
            {created ? (
              <div className="text-center" role="status">
                <h2 className="h4">Registration submitted</h2>
                <p>Check your email if confirmation is required. Administrator access must be assigned separately.</p>
                <Link className="btn btn-primary btn-xl" to="/">Back to home</Link>
              </div>
            ) : (
              <form onSubmit={submit}>
                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                <div className="form-floating mb-3">
                  <input className="form-control" id="admin-name" name="name" placeholder="Full name" required autoComplete="name" maxLength={120} />
                  <label htmlFor="admin-name">Full name</label>
                </div>
                <div className="form-floating mb-3">
                  <input className="form-control" id="admin-email" name="email" type="email" placeholder="Email address" required autoComplete="email" maxLength={254} />
                  <label htmlFor="admin-email">Email address</label>
                </div>
                <div className="form-floating mb-3">
                  <input className="form-control" id="admin-password" name="password" type="password" placeholder="Password" required autoComplete="new-password" />
                  <label htmlFor="admin-password">Password</label>
                </div>
                <div className="form-floating mb-4">
                  <input className="form-control" id="admin-confirm" name="confirmPassword" type="password" placeholder="Confirm password" required autoComplete="new-password" />
                  <label htmlFor="admin-confirm">Confirm password</label>
                </div>
                <div className="d-grid">
                  <button className="btn btn-primary btn-xl" type="submit" disabled={pending}>{pending ? 'Registering…' : 'Register Admin'}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
