import { Link } from 'react-router-dom';
import SectionHead from '../components/SectionHead';
import MediaImage from '../components/MediaImage';
import ContactBand from '../components/ContactBand';
import { useSiteContent } from '../content/siteContent';

export default function AboutPage() {
  const content = useSiteContent();
  const principles = [
    { title: content.principleOneTitle, description: content.principleOneDescription, icon: 'bi-people' },
    { title: content.principleTwoTitle, description: content.principleTwoDescription, icon: 'bi-shield-check' },
    { title: content.principleThreeTitle, description: content.principleThreeDescription, icon: 'bi-chat-dots' },
  ];
  return (
    <>
      <header className="page-section about-profile" aria-labelledby="about-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 gy-4 align-items-center justify-content-center">
            <div className="col-lg-4">
              <MediaImage slot="about.portrait" className="creative-portrait about-profile-portrait" priority />
            </div>
            <div className="col-lg-7 about-profile-copy">
              <p className="about-profile-role mb-2">{content.aboutRole}</p>
              <h1 className="fw-bold mb-3" id="about-title">{content.aboutTitle}</h1>
              <p className="about-profile-experience mb-4">{content.aboutExperience}</p>
              <p className="lead mb-3">{content.aboutIntro}</p>
              <p className="text-muted mb-4">{content.aboutBiography}</p>
              <Link className="btn btn-primary btn-xl" to="/#location">Get in touch</Link>
            </div>
          </div>
        </div>
      </header>
      <section className="page-section bg-light" aria-labelledby="principles-title">
        <div className="container px-4 px-lg-5">
          <SectionHead title={content.principlesHeading} id="principles-title" />
          <div className="row gx-4 gx-lg-5 gy-4 justify-content-center">
            {principles.map((principle, i) => (
              <article className="col-md-4 text-center" key={i}>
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
