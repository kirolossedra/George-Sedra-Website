import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { primaryNavigation, site } from '../data/site';

const DESKTOP_QUERY = '(min-width: 992px)';

// React implementation of the Creative template's responsive, scroll-shrinking navigation.
export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 0);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  const masthead = ['/', '/engineering', '/real-estate'].includes(pathname);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onViewportChange = () => { if (desktop.matches) setOpen(false); };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onViewportChange);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onViewportChange);
    };
  }, [open]);

  return (
    <nav id="mainNav" className={`navbar navbar-expand-lg navbar-light fixed-top py-3${!masthead || scrolled || open ? ' navbar-shrink' : ''}`} aria-label="Primary">
      <div className="container px-4 px-lg-5">
        <Link className="navbar-brand" to="/">{site.name}</Link>
        <button ref={toggleRef} className="navbar-toggler" type="button" aria-controls="navbarResponsive" aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(value => !value)}>
          <span className="navbar-toggler-icon" />
        </button>
        <div id="navbarResponsive" className={`collapse navbar-collapse${open ? ' show' : ''}`}>
          <ul className="navbar-nav ms-auto my-2 my-lg-0">
            {primaryNavigation.map(item => (
              <li className="nav-item" key={item.to}><NavLink className="nav-link" to={item.to} onClick={() => setOpen(false)}>{item.label}</NavLink></li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}
