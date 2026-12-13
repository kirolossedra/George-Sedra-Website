import { useEffect, useRef, useState } from 'react';

const endpoint = '/.netlify/functions/homepage-views';
type State = { views: number | null; error: string };

async function getViews(record: boolean): Promise<number> {
  const response = await fetch(endpoint, { method: record ? 'POST' : 'GET', cache: 'no-store' });
  const data = await response.json();
  if (!response.ok || !Number.isSafeInteger(data.views) || data.views < 0) throw Error(data.error || 'View count unavailable.');
  return data.views;
}

export default function HomepageViews({ admin = false }: { admin?: boolean }) {
  const [state, setState] = useState<State>({ views: null, error: '' });
  const [busy, setBusy] = useState(false);
  // A single promise per mount prevents React StrictMode's development-only
  // effect replay from recording the same page view twice.
  const initial = useRef<Promise<number> | null>(null);

  useEffect(() => {
    let active = true;
    initial.current ??= getViews(!admin);
    initial.current.then(views => {
      if (active) setState({ views, error: '' });
    }).catch(error => {
      if (active) setState({ views: null, error: error instanceof Error ? error.message : 'View count unavailable.' });
    });
    return () => { active = false; };
  }, [admin]);

  async function refresh() {
    setBusy(true);
    try { setState({ views: await getViews(false), error: '' }); }
    catch (error) { setState({ views: null, error: error instanceof Error ? error.message : 'View count unavailable.' }); }
    finally { setBusy(false); }
  }

  if (!admin) return state.views === null ? null : (
    <p className="small text-muted text-center py-3 mb-0" aria-label="Homepage views">{state.views.toLocaleString()} homepage views</p>
  );

  return (
    <section className="border rounded-4 p-4 mt-4" aria-labelledby="homepage-views-title">
      <h2 className="h4 mb-3" id="homepage-views-title">Homepage views</h2>
      <div role="status" aria-live="polite">
        {state.views !== null ? <p className="display-6 fw-bold mb-2">{state.views.toLocaleString()}</p> : <p className="text-muted">{state.error || 'Loading…'}</p>}
      </div>
      <p className="small text-muted">Total page loads since tracking started.</p>
      <button className="btn btn-outline-primary rounded-pill px-4" onClick={refresh} disabled={busy} type="button">{busy ? 'Refreshing…' : 'Refresh'}</button>
    </section>
  );
}
