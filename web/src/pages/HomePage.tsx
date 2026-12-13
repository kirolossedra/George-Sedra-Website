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

const businessMapsUrl = 'https://www.google.com/maps/search/?api=1&query=GS%20Engineering%2C%20189%20Queen%20St%20E%2C%20Cambridge%2C%20ON%20N3C%202B3%2C%20Canada&query_place_id=ChIJjVdX2J-JK4gRmQjQJJgcy-w';
const businessDirectionsUrl = 'https://www.google.com/maps/dir/?api=1&destination=GS%20Engineering%2C%20189%20Queen%20St%20E%2C%20Cambridge%2C%20ON%20N3C%202B3%2C%20Canada&destination_place_id=ChIJjVdX2J-JK4gRmQjQJJgcy-w';
const businessMapEmbed = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2897.192084396308!2d-80.3049168!3d43.435704099999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b899fd857578d%3A0xeccb1c9824d00899!2sGS%20Engineering!5e0!3m2!1sen!2sus!4v1797171838828!5m2!1sen!2sus';

const businessDetails = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': 'https://georgesedra.com/#business',
  name: 'GS Engineering',
  url: 'https://georgesedra.com/',
  telephone: '+1-519-497-3950',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '189 Queen St E',
    addressLocality: 'Cambridge',
    addressRegion: 'ON',
    postalCode: 'N3C 2B3',
    addressCountry: 'CA',
  },
  hasMap: businessMapsUrl,
  sameAs: [businessMapsUrl],
};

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

      <section className="page-section bg-light" id="location" aria-labelledby="location-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 gy-4 align-items-center">
            <div className="col-lg-5 text-center text-lg-start">
              <h2 className="mb-3" id="location-title">Find us</h2>
              <h3 className="h5 mb-2">GS Engineering</h3>
              <address className="text-muted mb-3">
                189 Queen St E<br />
                Cambridge, ON N3C 2B3<br />
                Canada
              </address>
              <p className="mb-4"><a href="tel:+15194973950">519-497-3950</a></p>
              <div className="d-flex flex-wrap gap-3 align-items-center justify-content-center justify-content-lg-start">
                <a className="btn btn-primary btn-xl" href={businessDirectionsUrl} target="_blank" rel="noopener noreferrer">Get directions</a>
                <a className="btn btn-outline-primary btn-xl" href={businessMapsUrl} target="_blank" rel="noopener noreferrer">Google Maps</a>
              </div>
            </div>
            <div className="col-lg-7">
              <iframe
                title="GS Engineering office on Google Maps"
                src={businessMapEmbed}
                className="d-block w-100 border-0 rounded-4"
                height="340"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      <script type="application/ld+json">{JSON.stringify(businessDetails)}</script>
      <ContactBand />
      <HomepageViews />
    </>
  );
}
