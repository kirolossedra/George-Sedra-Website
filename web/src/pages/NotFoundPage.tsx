import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="page-section text-center" aria-labelledby="not-found-title">
      <div className="container px-4 px-lg-5">
        <h1 id="not-found-title">Page not found</h1>
        <hr className="divider" />
        <p className="text-muted mb-4">This page is no longer available or does not exist.</p>
        <Link className="btn btn-primary btn-xl" to="/">Return home</Link>
      </div>
    </section>
  );
}
