import Posts from '../components/Posts';

export default function RealEstatePage() {
  return (
    <>
      <section className="page-section real-estate-instagram" id="instagram" aria-labelledby="instagram-title">
        <div className="container px-4 px-lg-5">
          <h1 className="text-center mb-4" id="instagram-title">Latest on Instagram</h1>
          <hr className="divider mb-5" />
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
      <Posts feed="real-estate" />
    </>
  );
}
