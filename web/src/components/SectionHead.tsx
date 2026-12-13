import type { ReactNode } from 'react';

export default function SectionHead({ title, id, children }: { title: string; id: string; children?: ReactNode }) {
  return (
    <div className="text-center mb-5">
      <h2 className="mt-0" id={id}>{title}</h2>
      <hr className="divider" />
      {children && <div className="text-muted creative-measure mx-auto">{children}</div>}
    </div>
  );
}
