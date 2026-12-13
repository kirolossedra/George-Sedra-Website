import SectionHead from '../components/SectionHead';
import MediaImage from '../components/MediaImage';
import ContactBand from '../components/ContactBand';
import { aboutContent } from '../data/pages/about';

export default function AboutPage() {
  const { title, intro, principles, leadership } = aboutContent;
  return (
    <>
      <section className="page-section creative-primary text-white" aria-labelledby="about-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 justify-content-center text-center">
            <div className="col-lg-8">
              <h1 className="fw-bold" id="about-title">{title}</h1>
              <hr className="divider divider-light" />
              <p className="mb-0">{intro}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="page-section" aria-labelledby="leadership-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 gy-4 align-items-center justify-content-center">
            <div className="col-sm-6 col-lg-3"><MediaImage slot="about.portrait" className="creative-portrait" /></div>
            <div className="col-lg-6 text-center">
              <h2 id="leadership-title">{leadership.name}</h2>
              <hr className="divider" />
              <p className="text-muted mb-0">{leadership.role}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="page-section bg-light" aria-labelledby="principles-title">
        <div className="container px-4 px-lg-5">
          <SectionHead title="How we work" id="principles-title" />
          <div className="row gx-4 gx-lg-5 gy-4 justify-content-center">
            {principles.map(principle => (
              <article className="col-md-4 text-center" key={principle.title}>
                <i className={`bi ${principle.icon} fs-1 creative-icon`} aria-hidden="true" />
                <h3 className="h4 mb-2 mt-3">{principle.title}</h3>
                <p className="text-muted mb-0">{principle.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <ContactBand />
    </>
  );
}
