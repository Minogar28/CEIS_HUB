import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const sectionTitleClass = 'text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-fg';
export const textLinkClass =
  'inline-flex min-h-6 items-center gap-1 rounded text-sm font-medium text-ceis-dark hover:underline underline-offset-4 dark:text-ceis-secondary';

export const SectionHeading: React.FC<{ title: string; to: string; linkLabel: string }> = ({ title, to, linkLabel }) => (
  <div className="flex items-baseline justify-between gap-3 border-b-2 border-border-strong pb-3">
    <h2 className={sectionTitleClass}>{title}</h2>
    <Link to={to} className={`${textLinkClass} shrink-0`}>
      {linkLabel} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
    </Link>
  </div>
);

/** Sección sin contenido: qué pasa y por dónde seguir. */
export const SectionNotice: React.FC<{ message: string; children: React.ReactNode }> = ({ message, children }) => (
  <div className="space-y-2 py-5">
    <p className="text-sm text-fg-muted">{message}</p>
    <p className="flex flex-wrap gap-x-5 gap-y-1">{children}</p>
  </div>
);

export const SectionSkeleton: React.FC<{ rows: number }> = ({ rows }) => (
  <ul className="divide-y divide-border" aria-hidden>
    {Array.from({ length: rows }, (_, i) => (
      <li key={i} className="py-4">
        <div className="h-16 animate-pulse rounded-xl bg-surface-3 motion-reduce:animate-none" />
      </li>
    ))}
  </ul>
);
