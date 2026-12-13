import type { ReactNode } from 'react';

type SectionHeadProps = {
  label: string;
  title: string;
  id?: string;
  split?: boolean;
  children?: ReactNode;
};

export default function SectionHead({ title, id, children }: SectionHeadProps) {
  return (
    <div className="creative-section-head text-center">
      <h2 id={id}>{title}</h2>
      <hr className="divider" />
      {children && <div className="creative-measure mx-auto text-muted">{children}</div>}
    </div>
  );
}
