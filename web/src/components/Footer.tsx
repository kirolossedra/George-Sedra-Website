import { Link } from 'react-router-dom';
import { companyNavigation, serviceNavigation, site } from '../data/site';

export default function Footer() {
  return (
    <footer className="bg-light py-5 creative-footer">
      <div className="container px-4 px-lg-5 text-center">
        <Link className="creative-footer-brand" to="/">{site.name}</Link>
        <nav className="creative-footer-links" aria-label="Footer">
          {[...serviceNavigation, ...companyNavigation].map(item => (
            <Link to={item.to} key={item.to}>{item.label}</Link>
          ))}
        </nav>
        <p className="small text-muted creative-measure mx-auto mb-3">{site.professionalNote}</p>
        <div className="small text-muted">Copyright © {new Date().getFullYear()} — {site.name}</div>
      </div>
    </footer>
  );
}
