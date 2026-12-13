import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import SectionHead from '../components/SectionHead';
import MediaImage from '../components/MediaImage';
import ContactBand from '../components/ContactBand';
import HomepageViews from '../components/HomepageViews';
import { homeContent } from '../data/pages/home';
import { useSiteContent } from '../content/siteContent';
import type { MediaSlotId } from '../media/types';

const examples: { slot: MediaSlotId; title: string; to: string }[] = [
  { slot: 'home.drawing', title: 'Engineering drawings', to: '/engineering' },
  { slot: 'realEstate.property', title: 'Property context', to: '/real-estate' },
];

export default function HomePage() {
  const content = useSiteContent();
  return (
    <>
      <PageHeader home title={content.homeTitle} intro={content.homeIntro} action={{ label: content.homeAction, to: '/contact' }} />

      <section className="page-section creative-primary text-white" aria-labelledby="about-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 justify-content-center">
            <div className="col-lg-8 text-center">
              <h2 className="mt-0" id="about-title">Engineering and property expertise</h2>
              <hr className="divider divider-light" />
              <p className="mb-4">{content.aboutBiography}</p>
              <Link className="btn btn-light btn-xl" to="/about">About us</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="services-title">
        <div className="container px-4 px-lg-5">
          <SectionHead title="Our services" id="services-title" />
          <div className="row gx-4 gx-lg-5 gy-5 justify-content-center">
            {homeContent.services.map(service => (
              <article className="col-md-6 col-lg-5 text-center d-flex flex-column align-items-center" key={service.to}>
                <div className="mb-2"><i className={`bi ${service.icon} fs-1 creative-icon`} aria-hidden="true" /></div>
                <h3 className="h4 mb-2">{service.title}</h3>
                <p className="text-muted mb-4">{service.description}</p>
                <Link className="btn btn-outline-primary btn-xl mt-auto" to={service.to}>Explore service</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="portfolio" aria-label="Project and property reference imagery">
        <div className="container-fluid p-0">
          <div className="row g-0">
            {examples.map(example => (
              <div className="col-md-6" key={example.slot}>
                <Link className="portfolio-box" to={example.to}>
                  <MediaImage slot={example.slot} className="creative-portfolio-image" />
                  <div className="portfolio-box-caption"><div className="project-name">{example.title}</div></div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="process-title">
        <div className="container px-4 px-lg-5">
          <SectionHead title="How we work" id="process-title" />
          <div className="row gx-4 gx-lg-5 gy-4 justify-content-center">
            {homeContent.process.map(step => (
              <article className="col-md-4 text-center" key={step.title}>
                <i className={`bi ${step.icon} fs-1 creative-icon`} aria-hidden="true" />
                <h3 className="h5 mt-3 mb-2">{step.title}</h3>
                <p className="text-muted mb-0">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ContactBand />
      <HomepageViews />
    </>
  );
}
