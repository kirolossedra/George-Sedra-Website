import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import SectionHead from '../components/SectionHead';
import MediaImage from '../components/MediaImage';
import ContactBand from '../components/ContactBand';
import { engineeringContent } from '../data/pages/engineering';

export default function EngineeringPage() {
  const { title, intro, objective, services, responsibility } = engineeringContent;
  return (
    <>
      <PageHeader title={title} intro={intro} image="drawing" action={{ label: 'Discuss your project', to: '/#location' }} />
      <section className="page-section creative-primary text-white" aria-labelledby="engineering-intro-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 justify-content-center text-center">
            <div className="col-lg-8">
              <h2 id="engineering-intro-title">From design to approval</h2>
              <hr className="divider divider-light" />
              <p className="mb-4">{objective}</p>
              <a className="btn btn-light btn-xl" href="#engineering-services">Our services</a>
            </div>
          </div>
        </div>
      </section>
      <section className="page-section" id="engineering-services" aria-labelledby="engineering-services-title">
        <div className="container px-4 px-lg-5">
          <SectionHead title="Engineering services" id="engineering-services-title" />
          <div className="row gx-4 gx-lg-5 gy-5 justify-content-center">
            {services.map(service => (
              <article className="col-md-6 col-lg-4 text-center" key={service.title}>
                <div className="mb-2"><i className={`bi ${service.icon} fs-1 creative-icon`} aria-hidden="true" /></div>
                <h3 className="h4 mb-3">{service.title}</h3>
                <ul className="list-unstyled text-muted mb-0 creative-service-list">
                  {service.items.map(item => <li key={item}>{item}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="page-section bg-light" aria-labelledby="engineering-drawing-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 gy-4 align-items-center">
            <div className="col-lg-6"><MediaImage slot="engineering.drawing" /></div>
            <div className="col-lg-6 text-center">
              <h2 id="engineering-drawing-title">Professional responsibility</h2>
              <hr className="divider" />
              <p className="text-muted mb-4">{responsibility}</p>
              <Link className="btn btn-primary btn-xl" to="/#location">Discuss your submission</Link>
            </div>
          </div>
        </div>
      </section>
      <ContactBand title="Ready to start your engineering project?" />
    </>
  );
}
