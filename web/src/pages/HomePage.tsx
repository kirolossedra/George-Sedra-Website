import { Link } from 'react-router-dom';
import MediaImage from '../components/MediaImage';
import HomepageViews from '../components/HomepageViews';
import Posts from '../components/Posts';
import { useSiteContent } from '../content/siteContent';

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
  email: 'georgesedra10@gmail.com',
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
      <header className="page-section about-profile" aria-labelledby="home-title">
        <div className="container px-4 px-lg-5">
          <div className="row gx-4 gx-lg-5 gy-4 align-items-center justify-content-center">
            <div className="col-lg-4">
              <MediaImage slot="about.portrait" className="creative-portrait about-profile-portrait" priority />
            </div>
            <div className="col-lg-7 about-profile-copy">
              <p className="about-profile-role mb-2">{content.aboutRole}</p>
              <h1 className="fw-bold mb-3" id="home-title">{content.homeTitle}</h1>
              <p className="about-profile-experience mb-4">{content.aboutExperience}</p>
              <p className="lead mb-4">{content.homeIntro}</p>
              <Link className="btn btn-primary btn-xl" to="/#location">{content.homeAction}</Link>
            </div>
          </div>
        </div>
      </header>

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
              <p className="mb-2"><a href="tel:+15194973950">519-497-3950</a></p>
              <p className="mb-4"><a href="mailto:georgesedra10@gmail.com">georgesedra10@gmail.com</a></p>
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

      <Posts />
      <script type="application/ld+json">{JSON.stringify(businessDetails)}</script>
      <HomepageViews />
    </>
  );
}
