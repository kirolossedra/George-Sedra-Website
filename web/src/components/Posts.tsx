import { useEffect, useState, type FormEvent } from 'react';

const endpoint = '/.netlify/functions/posts';
type Feed = 'home' | 'real-estate' | 'engineering';
const adminTitles: Record<Feed, string> = { home: 'Manage homepage posts', 'real-estate': 'Manage real estate posts', engineering: 'Manage engineering posts' };
type Post = { id: string; body: string; created_at: string };
type PostPage = { posts: Post[]; hasMore: boolean };
const emptyPage: PostPage = { posts: [], hasMore: false };
const dateFormatter = new Intl.DateTimeFormat('en-CA', { dateStyle: 'medium', timeZone: 'America/Toronto' });

function feedUrl(feed: Feed) {
  return endpoint + '?feed=' + encodeURIComponent(feed);
}

function photoUrl(feed: Feed, id: string) {
  return feedUrl(feed) + '&photo=' + encodeURIComponent(id);
}

async function callApi(url: string, options?: RequestInit) {
  const response = await fetch(url, { cache: 'no-store', ...options });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || 'Could not connect to posts.');
  return result;
}

async function getPage(feed: Feed, page: number, signal?: AbortSignal): Promise<PostPage> {
  const result = await callApi(feedUrl(feed) + '&page=' + page, { signal });
  if (!Array.isArray(result.posts) || typeof result.hasMore !== 'boolean') throw Error('Invalid posts response.');
  return result;
}

// Resize phone photos, remove embedded metadata and encode a compact JPEG
// before sending it. The original file remains untouched.
async function preparePhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(Error('Could not open this photo. Try JPEG, PNG or WebP.'));
      image.src = url;
    });
    if (!image.naturalWidth || !image.naturalHeight) throw Error('Invalid photo.');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw Error('Photo processing is unavailable.');
    for (const maximum of [1600, 1200, 900]) {
      const scale = Math.min(1, maximum / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL('image/jpeg', 0.82);
      const photo = data.slice(data.indexOf(',') + 1);
      if (data.startsWith('data:image/jpeg;base64,') && photo.length <= 1200000) return photo;
    }
    throw Error('Could not compress the photo. Choose a smaller image.');
  } finally { URL.revokeObjectURL(url); }
}

export default function Posts({ admin = false, feed = 'home' }: { admin?: boolean; feed?: Feed }) {
  const [data, setData] = useState<PostPage>(emptyPage);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [photoVersions, setPhotoVersions] = useState<Record<string, number>>({});
  const [editError, setEditError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getPage(feed, 0, controller.signal).then(setData)
      .catch(e => { if (!controller.signal.aborted) setError(e.message || 'Could not load posts.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [feed]);

  async function refresh() {
    setData(await getPage(feed, 0));
    setPage(0);
  }

  async function retry() {
    setBusy(true); setError('');
    try { await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load posts.'); }
    finally { setBusy(false); }
  }

  async function loadMore() {
    setBusy(true); setError('');
    try {
      const next = await getPage(feed, page + 1);
      setData(previous => ({
        posts: [...previous.posts, ...next.posts.filter(post => !previous.posts.some(p => p.id === post.id))],
        hasMore: next.hasMore,
      }));
      setPage(p => p + 1);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load posts.'); }
    finally { setBusy(false); }
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const file = fields.get('photo');
    const body = String(fields.get('body') || '').trim();
    if (!(file instanceof File) || !file.size || !body) { setError('Choose a photo and enter text.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const photo = await preparePhoto(file);
      await callApi(feedUrl(feed), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ photo, body }) });
      form.reset();
      setNotice('Post published.');
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not publish the post.'); }
    finally { setBusy(false); }
  }

  async function update(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const file = fields.get('photo');
    const body = String(fields.get('body') || '').trim();
    if (!body) { setEditError('Enter the post text.'); return; }
    setBusy(true); setEditError(''); setError(''); setNotice('');
    try {
      const photo = file instanceof File && file.size ? await preparePhoto(file) : undefined;
      const { post }: { post: Post } = await callApi(feedUrl(feed) + '&id=' + encodeURIComponent(id), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body, ...(photo ? { photo } : {}) }),
      });
      setData(previous => ({ ...previous, posts: previous.posts.map(item => item.id === id ? post : item) }));
      if (photo) setPhotoVersions(previous => ({ ...previous, [id]: Date.now() }));
      setEditingId(null);
      setNotice('Post updated.');
    } catch (e) { setEditError(e instanceof Error ? e.message : 'Could not update the post.'); }
    finally { setBusy(false); }
  }

  async function remove(id: string) {
    if (!window.confirm('Remove this post and its photo permanently?')) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await callApi(feedUrl(feed) + '&id=' + encodeURIComponent(id), { method: 'DELETE' });
      setData(previous => ({ ...previous, posts: previous.posts.filter(post => post.id !== id) }));
      setNotice('Post removed.');
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not remove the post.'); }
    finally { setBusy(false); }
  }

  const id = admin ? 'admin-posts-title-' + feed : 'posts-title';
  const photoId = 'post-photo-' + feed;
  const bodyId = 'post-body-' + feed;
  return (
    <section className={admin ? 'border rounded-4 p-4 mt-4' : 'page-section'} aria-labelledby={id} id={admin ? undefined : 'posts'}>
      <div className={admin ? undefined : 'container px-4 px-lg-5'}>
        <h2 className={admin ? 'h4 mb-4' : 'mb-4'} id={id}>{admin ? adminTitles[feed] : 'Posts'}</h2>
        {admin && (
          <form onSubmit={publish} className="mb-4">
            <fieldset disabled={loading || busy || editingId !== null}>
              <label htmlFor={photoId} className="form-label">Photo</label>
              <input className="form-control mb-3" id={photoId} name="photo" type="file" accept="image/*" required />
              <label htmlFor={bodyId} className="form-label">Text</label>
              <textarea className="form-control mb-3" id={bodyId} name="body" rows={5} maxLength={10000} required />
              <button type="submit" className="btn btn-primary rounded-pill px-4">{busy ? 'Working…' : 'Publish post'}</button>
            </fieldset>
          </form>
        )}
        {notice && <p role="status" className="alert alert-success">{notice}</p>}
        {error && <div role="alert" className="alert alert-danger">{error} <button type="button" className="btn btn-sm btn-outline-primary ms-2" onClick={retry} disabled={busy || editingId !== null}>Refresh</button></div>}
        {loading ? <p role="status" className="text-muted">Loading posts…</p> : !data.posts.length && !error ? <p className="text-muted mb-0">No posts yet.</p> : (
          <div className="row g-4">
            {data.posts.map(post => (
              <article key={post.id} className="col-md-6">
                <div className="border rounded-4 overflow-hidden h-100">
                  <img src={photoUrl(feed, post.id) + (photoVersions[post.id] ? "&v=" + photoVersions[post.id] : "")} alt="" loading="lazy" decoding="async" className="d-block w-100" style={{ aspectRatio: '4 / 3', objectFit: 'contain', background: '#f6f6f6' }} />
                  <div className="p-3 p-md-4">
                    <time className="text-muted small d-block mb-2" dateTime={post.created_at}>{dateFormatter.format(new Date(post.created_at))}</time>
                    {admin && editingId === post.id ? (
                      <form onSubmit={event => update(event, post.id)} aria-label="Edit post">
                        <fieldset disabled={busy}>
                          <label className="form-label" htmlFor={'edit-body-' + post.id}>Text</label>
                          <textarea className="form-control mb-3" id={'edit-body-' + post.id} name="body" defaultValue={post.body} rows={5} maxLength={10000} required />
                          <label className="form-label" htmlFor={'edit-photo-' + post.id}>Replace photo (optional)</label>
                          <input className="form-control mb-3" id={'edit-photo-' + post.id} name="photo" type="file" accept="image/*" />
                          {editError && <p className="alert alert-danger" role="alert">{editError}</p>}
                          <div className="d-flex flex-wrap gap-2">
                            <button type="submit" className="btn btn-primary rounded-pill">{busy ? 'Saving…' : 'Save changes'}</button>
                            <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={() => { setEditingId(null); setEditError(''); }}>Cancel</button>
                          </div>
                        </fieldset>
                      </form>
                    ) : (
                      <>
                        <p className="mb-0" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.body}</p>
                        {admin && (
                          <div className="d-flex flex-wrap gap-2 mt-3">
                            <button type="button" className="btn btn-outline-primary rounded-pill" disabled={busy || editingId !== null} onClick={() => { setEditingId(post.id); setEditError(''); setNotice(''); }}>Edit post</button>
                            <button type="button" className="btn btn-outline-danger rounded-pill" disabled={busy || editingId !== null} onClick={() => remove(post.id)}>Remove post</button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        {data.hasMore && <button className="btn btn-outline-primary rounded-pill mt-4" type="button" disabled={busy || editingId !== null} onClick={loadMore}>{busy ? 'Loading…' : 'Load more'}</button>}
      </div>
    </section>
  );
}
