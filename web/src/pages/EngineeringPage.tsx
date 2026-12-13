import Posts from '../components/Posts';
import { engineeringContent } from '../data/pages/engineering';

export default function EngineeringPage() {
  const { title, intro, services } = engineeringContent;
  return (
    <>
      <section className="page-section" id="engineering-services" aria-labelledby="engineering-services-title">
        <div className="container px-4 px-lg-5">
          <h1 className="text-center mb-3" id="engineering-services-title">{title}</h1>
          <hr className="divider" />
          <p className="text-center text-muted mb-5">{intro}</p>
          <ul className="row g-3 list-unstyled mb-0">
            {services.map(service => (
              <li className="col-sm-6 col-lg-4" key={service.title}>
                <div className="d-flex align-items-center gap-3 border rounded-3 p-3 h-100">
                  <i className={`bi ${service.icon} fs-4 creative-icon flex-shrink-0`} aria-hidden="true" />
                  <span className="fw-bold">{service.title}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Posts feed="engineering" />
    </>
  );
}
