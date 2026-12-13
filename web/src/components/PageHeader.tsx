import { Link } from 'react-router-dom';

type PageHeaderProps = {
  title: string;
  intro: string;
  image?: 'street' | 'drawing';
  home?: boolean;
  action?: { label: string; to: string };
};

// Adapted directly from the upstream Creative masthead HTML.
export default function PageHeader({ title, intro, image = 'street', home = false, action }: PageHeaderProps) {
  return (
    <header className={`masthead ${home ? 'masthead-home' : 'masthead-inner'} masthead-${image}`} aria-labelledby="page-title">
      <div className="container px-4 px-lg-5 h-100">
        <div className="row gx-4 gx-lg-5 h-100 align-items-center justify-content-center text-center">
          <div className={`col-lg-9 ${home ? 'align-self-end' : ''}`}>
            <h1 className="text-white fw-bold" id="page-title">{title}</h1>
            <hr className="divider" />
          </div>
          <div className={`col-lg-8 ${home ? 'align-self-baseline' : ''}`}>
            <p className={`text-white-75 ${action ? 'mb-5' : 'mb-0'}`}>{intro}</p>
            {action && <Link className="btn btn-primary btn-xl" to={action.to}>{action.label}</Link>}
          </div>
        </div>
      </div>
      {image === 'street' && <small className="masthead-credit">Street View imagery © 2025 Google</small>}
    </header>
  );
}
