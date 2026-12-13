import { useEffect, useRef, useState, type FormEvent } from 'react';
import { contactContent } from '../data/pages/contact';

// Uses the original Creative contact form structure with Bootstrap floating labels.
// Submission remains a local preview until verified company contact details and API integration are available.
export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const confirmationRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (submitted) confirmationRef.current?.focus();
  }, [submitted]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <section className="page-section" id="contact" aria-labelledby="contact-title">
      <div className="container px-4 px-lg-5">
        <div className="row gx-4 gx-lg-5 justify-content-center">
          <div className="col-lg-8 col-xl-6 text-center">
            <h1 className="mt-0" id="contact-title">Let's get in touch</h1>
            <hr className="divider" />
            <p className="text-muted mb-5">{contactContent.intro}</p>
          </div>
        </div>
        <div className="row gx-4 gx-lg-5 justify-content-center">
          <div className="col-lg-6">
            <div className="alert alert-secondary small mb-4" role="note">{contactContent.notice}</div>
            {submitted ? (
              <div className="text-center py-5" role="status">
                <h2 className="h4" ref={confirmationRef} tabIndex={-1}>Contact preview complete</h2>
                <p className="text-muted mb-4">No message was sent or stored.</p>
                <button className="btn btn-outline-primary btn-xl" type="button" onClick={() => setSubmitted(false)}>Try again</button>
              </div>
            ) : (
              <form onSubmit={submit} aria-label="Project enquiry preview">
                <div className="form-floating mb-3">
                  <input className="form-control" id="name" name="name" type="text" placeholder="Full name" required autoComplete="name" />
                  <label htmlFor="name">Full name</label>
                </div>
                <div className="form-floating mb-3">
                  <input className="form-control" id="email" name="email" type="email" placeholder="name@example.com" required autoComplete="email" />
                  <label htmlFor="email">Email address</label>
                </div>
                <div className="form-floating mb-3">
                  <input className="form-control" id="phone" name="phone" type="tel" placeholder="Phone number" autoComplete="tel" />
                  <label htmlFor="phone">Phone number (optional)</label>
                </div>
                <div className="form-floating mb-3">
                  <select className="form-select" id="service" name="service" defaultValue="" required>
                    <option value="" disabled>Select a service</option>
                    {contactContent.serviceOptions.map(option => <option key={option}>{option}</option>)}
                  </select>
                  <label htmlFor="service">Service</label>
                </div>
                <div className="form-floating mb-3">
                  <input className="form-control" id="location" name="location" type="text" placeholder="Project location" />
                  <label htmlFor="location">Project location (optional)</label>
                </div>
                <div className="form-floating mb-4">
                  <textarea className="form-control creative-message" id="message" name="message" placeholder="Project details" required />
                  <label htmlFor="message">Project details</label>
                </div>
                <div className="d-grid">
                  <button className="btn btn-primary btn-xl" type="submit">Preview enquiry</button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
