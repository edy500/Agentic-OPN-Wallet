import type { ReactNode } from 'react';

type CardProps = {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  icon?: ReactNode;
  fullHeight?: boolean;
};

export function Card({ title, subtitle, children, icon, fullHeight }: CardProps) {
  return (
    <section
      className={[
        'rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-sky-950/15 backdrop-blur md:p-6',
        fullHeight ? 'h-full' : ''
      ].join(' ')}
    >
      {(title || subtitle || icon) ? (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {title ? <h2 className="text-lg font-semibold text-white">{title}</h2> : null}
            {subtitle ? <p className="mt-1 text-sm leading-6 text-slate-400">{subtitle}</p> : null}
          </div>
          {icon ? <div className="shrink-0">{icon}</div> : null}
        </div>
      ) : null}
      <div>{children}</div>
    </section>
  );
}
