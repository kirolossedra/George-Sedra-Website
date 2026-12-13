import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { contentEndpoint, defaultContent, loadSiteContent, type SiteContent } from '../content/siteContent';

const sections: { title: string; fields: { key: keyof SiteContent; label: string; long?: boolean }[] }[] = [
  { title: 'Home hero', fields: [
    { key: 'homeTitle', label: 'Headline' }, { key: 'homeIntro', label: 'Introduction', long: true }, { key: 'homeAction', label: 'Button text' },
  ] },
  { title: 'About George Sedra', fields: [
    { key: 'aboutTitle', label: 'Headline' }, { key: 'aboutRole', label: 'Professional designation' },
    { key: 'aboutExperience', label: 'Experience' }, { key: 'aboutIntro', label: 'Introduction', long: true },
    { key: 'aboutBiography', label: 'Biography', long: true },
  ] },
  { title: 'About — How we work', fields: [
    { key: 'principlesHeading', label: 'Section heading' },
    { key: 'principleOneTitle', label: 'First principle' }, { key: 'principleOneDescription', label: 'First description', long: true },
    { key: 'principleTwoTitle', label: 'Second principle' }, { key: 'principleTwoDescription', label: 'Second description', long: true },
    { key: 'principleThreeTitle', label: 'Third principle' }, { key: 'principleThreeDescription', label: 'Third description', long: true },
  ] },
];

export default function ContentEditor() {
  const [content, setContent] = useState(defaultContent);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadSiteContent(controller.signal).then(value => { setContent(value); setLoaded(true); }).catch(() => {
      if (!controller.signal.aborted) setNotice({ text: 'Could not load saved content. Reload this page before editing.', error: true });
    });
    return () => controller.abort();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch(contentEndpoint, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content }) });
      const result = await response.json();
      if (!response.ok || result.saved !== true) throw Error(result.error || 'Could not save changes.');
      setContent(result.content);
      setNotice({ text: 'Changes published to the website.', error: false });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Could not save changes.', error: true });
    } finally { setBusy(false); }
  }

  return (
    <section className="mt-5" aria-labelledby="content-editor-title">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h2 className="h3 mb-0" id="content-editor-title">Website content</h2>
        <div className="d-flex gap-3"><Link to="/">View Home</Link><Link to="/about">View About</Link></div>
      </div>
      {!loaded && !notice && <p role="status">Loading website content…</p>}
      <form onSubmit={save}>
        <fieldset disabled={!loaded || busy}>
          <div className="row g-4">
            {sections.map(section => (
              <div className="col-12" key={section.title}>
                <div className="border rounded-4 p-4">
                  <h3 className="h5 mb-4">{section.title}</h3>
                  {section.fields.map(field => (
                    <div className="mb-3" key={field.key}>
                      <label className="form-label" htmlFor={field.key}>{field.label}</label>
                      {field.long ? <textarea id={field.key} className="form-control" rows={3} value={content[field.key]} required onChange={event => setContent(previous => ({ ...previous, [field.key]: event.target.value }))} />
                        : <input id={field.key} className="form-control" value={content[field.key]} required onChange={event => setContent(previous => ({ ...previous, [field.key]: event.target.value }))} />}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button type="submit" className="btn btn-primary btn-xl mt-4">{busy ? 'Saving…' : 'Publish changes'}</button>
        </fieldset>
        {notice && <p role="status" className={`alert mt-3 ${notice.error ? 'alert-danger' : 'alert-success'}`}>{notice.text}</p>}
      </form>
    </section>
  );
}
