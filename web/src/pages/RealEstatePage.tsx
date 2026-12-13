import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import SectionHead from '../components/SectionHead';
import MediaImage from '../components/MediaImage';
import ContactBand from '../components/ContactBand';
import { realEstateContent } from '../data/pages/realEstate';

export default function RealEstatePage() {
  const { title, intro, objective, services } = realEstateContent;
  return (
    <>
      <PageHeader title={title} intro={intro} action={{ label: 'Discuss a property', to: '/contact' }} />
      <section className="page-section real-estate-instagram" id="instagram" aria-labelledby="instagram-title">
        <div className="container px-4 px-lg-5">
          <SectionHead title="Latest on Instagram" id="instagram-title" />
          <div className="real-estate-instagram-frame">
            <iframe
              src="https://www.instagram.com/gs_realestateagent/embed/"
              title="Latest posts from George Sedra for Real Estate on Instagram"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
          <div className="text-center mt-4">
            <a className="btn btn-outline-primary rounded-pill px-4 py-2" href="https://www.instagram.com/gs_realestateagent/" target="_blank" rel="noopener noreferrer">
              <i className="bi bi-instagram me-2" aria-hidden="true" />@gs_realestateagent
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>
      <section className="page-section creative-primary text-white" aria-labelledby="property-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 justify-content-center text-center">
            <div className="col-lg-8">
              <h2 id="property-title">Make informed property decisions</h2>
              <hr className="divider divider-light" />
              <p className="mb-4">{objective}</p>
              <a className="btn btn-light btn-xl" href="#property-services">Our services</a>
            </div>
          </div>
        </div>
      </section>
      <section className="page-section" id="property-services" aria-labelledby="property-services-title">
        <div className="container px-4 px-lg-5">
          <SectionHead title="Real estate services" id="property-services-title" />
          <div className="row gx-4 gx-lg-5 gy-5 justify-content-center">
            {services.map(service => (
              <article className="col-sm-6 col-lg-3 text-center" key={service.title}>
                <div className="mb-2"><i className={`bi ${service.icon} fs-1 creative-icon`} aria-hidden="true" /></div>
                <h3 className="h4 mb-2">{service.title}</h3>
                <p className="text-muted mb-0">{service.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="page-section bg-light" aria-labelledby="property-context-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 gy-4 align-items-center">
            <div className="col-lg-6"><MediaImage slot="realEstate.context" /></div>
            <div className="col-lg-6 text-center">
              <h2 id="property-context-title">Engineering and real estate</h2>
              <hr className="divider" />
              <p className="text-muted mb-4">When a property calls for technical review, we coordinate the relevant engineering services while maintaining separate professional responsibilities.</p>
              <Link className="btn btn-primary btn-xl" to="/engineering">Engineering services</Link>
            </div>
          </div>
        </div>
      </section>
      <ContactBand title="Let's discuss your property" />
    </>
  );
}
