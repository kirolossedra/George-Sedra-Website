import { Link } from 'react-router-dom';
import MediaImage from '../components/MediaImage';
import { homeContent } from '../data/pages/home';
import { aboutContent } from '../data/pages/about';
import type { MediaSlotId } from '../media/types';

// Adapted from Start Bootstrap Creative v7.0.7 (MIT).
const serviceIcons = ['bi-building', 'bi-globe2', 'bi-house-door'];

const examples: { slot: MediaSlotId; title: string; to: string }[] = [
  { slot: 'home.drawing', title: 'Engineering drawings', to: '/engineering' },
  { slot: 'environmental.siteLocation', title: 'Environmental site context', to: '/environmental' },
  { slot: 'realEstate.property', title: 'Property context', to: '/real-estate' },
];

export default function HomePage() {
  const { hero, services, process, story, closing } = homeContent;

  return (
    <>
      <header className="masthead" aria-labelledby="home-title">
        <div className="container px-4 px-lg-5 h-100">
          <div className="row gx-4 gx-lg-5 h-100 align-items-center justify-content-center text-center">
            <div className="col-lg-9 align-self-end">
              <h1 className="text-white fw-bold" id="home-title">Engineering, environmental &amp; real estate consulting</h1>
              <hr className="divider" />
            </div>
            <div className="col-lg-8 align-self-baseline">
              <p className="masthead-lead mb-5">{hero.lead}</p>
              <Link className="btn btn-primary btn-xl" to={hero.primaryAction.to}>{hero.primaryAction.label}</Link>
            </div>
          </div>
        </div>
        <small className="masthead-credit">Street View imagery © 2025 Google</small>
      </header>

      <section className="page-section creative-primary" aria-labelledby="about-intro-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 justify-content-center">
            <div className="col-lg-8 text-center">
              <h2 id="about-intro-title" className="text-white mt-0">{story.title}</h2>
              <hr className="divider divider-light" />
              <p className="creative-primary-copy mb-4">{aboutContent.header.intro}</p>
              <Link className="btn btn-light btn-xl" to="/about">About us</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section" id="services" aria-labelledby="services-title">
        <div className="container px-4 px-lg-5">
          <h2 className="text-center mt-0" id="services-title">Our services</h2>
          <hr className="divider" />
          <div className="row gx-4 gx-lg-5 justify-content-center">
            {services.items.map((service, index) => (
              <div className="col-md-6 col-lg-4 text-center" key={service.to}>
                <article className="creative-service mt-4">
                  <div className="mb-3"><i className={`bi ${serviceIcons[index]} fs-1 creative-icon`} aria-hidden="true" /></div>
                  <h3 className="h4 mb-3">{service.title}</h3>
                  <p className="text-muted mb-4">{service.description}</p>
                  <Link className="btn btn-outline-primary btn-xl" to={service.to}>Explore service</Link>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="portfolio" aria-label="Project and property reference imagery">
        <div className="container-fluid p-0">
          <div className="row g-0">
            {examples.map((example) => (
              <div className="col-lg-4" key={example.slot}>
                <Link className="portfolio-box" to={example.to} aria-label={example.title}>
                  <MediaImage slot={example.slot} className="creative-portfolio-image" />
                  <div className="portfolio-box-caption">
                    <div className="project-name">{example.title}</div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="process-title">
        <div className="container px-4 px-lg-5 text-center">
          <h2 id="process-title">{process.title}</h2>
          <hr className="divider" />
          <p className="creative-measure text-muted mx-auto mb-5">{process.intro}</p>
          <ol className="row gx-4 gx-lg-5 gy-4" role="list">
            {process.steps.map((step, index) => (
              <li className="col-md-6 col-lg-3" key={step.title}>
                <span className="creative-step">{index + 1}</span>
                <h3 className="h5 mb-2">{step.title}</h3>
                <p className="text-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="page-section bg-dark text-white" aria-labelledby="closing-title">
        <div className="container px-4 px-lg-5 text-center">
          <h2 className="text-white mb-4 creative-measure mx-auto" id="closing-title">Careers at GS Engineering</h2>
          <Link className="btn btn-light btn-xl" to="/careers">View careers</Link>
        </div>
      </section>
      <section className="page-section creative-contact" aria-labelledby="contact-title">
        <div className="container px-4 px-lg-5 text-center">
          <h2 id="contact-title">Let's get in touch</h2>
          <hr className="divider" />
          <p className="text-muted creative-measure mx-auto mb-4">{closing.title}</p>
          <Link className="btn btn-primary btn-xl" to={closing.action.to}>{closing.action.label}</Link>
        </div>
      </section>
    </>
  );
}
