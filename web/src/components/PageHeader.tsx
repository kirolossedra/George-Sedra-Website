import type { ReactNode } from 'react';

type PageHeaderProps = {
  label: string;
  title: string;
  intro?: string;
  aside?: ReactNode;
  children?: ReactNode;
};

export default function PageHeader({ label, title, intro, aside, children }: PageHeaderProps) {
  return (
    <header className="creative-page-header">
      <div className="container px-4 px-lg-5">
        <div className="row gx-4 gx-lg-5 gy-4 justify-content-center align-items-center">
          <div className={aside ? 'col-lg-7' : 'col-lg-9 text-center'}>
            <p className="creative-page-label mb-3">{label}</p>
            <h1 className="creative-page-title">{title}</h1>
            <hr className={aside ? 'divider ms-0' : 'divider'} />
            {intro && <p className={aside ? 'creative-page-intro' : 'creative-page-intro mx-auto'}>{intro}</p>}
            {children}
          </div>
          {aside && <div className="col-lg-5">{aside}</div>}
        </div>
      </div>
    </header>
  );
}
