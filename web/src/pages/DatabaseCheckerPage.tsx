import { useState } from 'react';

type Check = { status: 'idle' | 'checking' | 'saved' | 'missing' | 'error'; message?: string };

export default function DatabaseCheckerPage() {
  const [check, setCheck] = useState<Check>({ status: 'idle' });

  async function verify() {
    setCheck({ status: 'checking' });
    try {
      const response = await fetch('/.netlify/functions/database-checker', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok || typeof data.saved !== 'boolean') {
        setCheck({ status: 'error', message: typeof data.error === 'string' ? data.error : 'Database check unavailable.' });
      } else {
        setCheck({ status: data.saved ? 'saved' : 'missing' });
      }
    } catch {
      setCheck({ status: 'error', message: 'Could not reach the database checker. Try again.' });
    }
  }

  return (
    <section className="page-section" aria-labelledby="database-checker-title">
      <div className="container px-4 px-lg-5">
        <div className="row justify-content-center">
          <div className="col-lg-6 text-center">
            <h1 id="database-checker-title" className="mt-0">Database Checker</h1>
            <hr className="divider mb-4" />
            <p className="text-muted mb-4">Verify that the registered account was saved in Supabase.</p>
            <button type="button" className="btn btn-primary btn-xl" onClick={verify} disabled={check.status === 'checking'}>
              {check.status === 'checking' ? 'Checking…' : 'Check Database'}
            </button>
            <div className="mt-4" role="status" aria-live="polite">
              {check.status === 'saved' && <div className="alert alert-success mb-0">Account found in Supabase.</div>}
              {check.status === 'missing' && <div className="alert alert-warning mb-0">The registered account was not found in Supabase.</div>}
              {check.status === 'error' && <div className="alert alert-danger mb-0">{check.message}</div>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
