import { Link } from 'react-router-dom';

export default function ContactBand({ title = 'Discuss your project', label = 'Contact us' }: { title?: string; label?: string }) {
  return (
    <section className="page-section bg-dark text-white">
      <div className="container px-4 px-lg-5 text-center">
        <h2 className="mb-4">{title}</h2>
        <Link className="btn btn-light btn-xl" to="/#location">{label}</Link>
      </div>
    </section>
  );
}
