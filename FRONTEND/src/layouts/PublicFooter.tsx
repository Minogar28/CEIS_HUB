import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Mail } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { renderCopyright } from '@/data/siteDefaults';
import { useSiteFooter } from '@/hooks/useSiteFooter';
import type { FooterLink } from '@/types/site.types';

const linkClass = 'inline-flex items-center gap-1 hover:text-ceis-secondary transition-colors';

const FooterAnchor: React.FC<{ link: FooterLink }> = ({ link }) =>
  link.url.startsWith('/') ? (
    <Link to={link.url} className={linkClass}>
      {link.label}
    </Link>
  ) : (
    <a
      href={link.url}
      className={linkClass}
      {...(link.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noreferrer' })}
    >
      {link.label}
      {!link.url.startsWith('mailto:') && <ExternalLink className="h-3 w-3" aria-hidden />}
    </a>
  );

/** Pie de página institucional. Su contenido lo edita el superadministrador en Configuración. */
export const PublicFooter: React.FC = () => {
  const footer = useSiteFooter();

  return (
    <footer className="border-t border-slate-800 bg-slate-900 pt-12 pb-8 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 grid grid-cols-1 gap-8 border-b border-slate-800 pb-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <BrandMark tone="inverse" />
            {footer.description && <p className="max-w-md text-sm text-slate-400">{footer.description}</p>}
            {footer.addressLines.length > 0 && (
              <address className="text-xs not-italic text-slate-400">
                {footer.addressLines.map((line, i) => (
                  <p key={i} className={i === 0 ? 'font-medium text-slate-300' : undefined}>
                    {line}
                  </p>
                ))}
              </address>
            )}
            {footer.contactEmail && (
              <a href={`mailto:${footer.contactEmail}`} className={`${linkClass} text-sm text-slate-300`}>
                <Mail className="h-3.5 w-3.5" aria-hidden /> {footer.contactEmail}
              </a>
            )}
          </div>

          {footer.columns.map((column, i) => (
            <nav key={i} aria-label={column.title} className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-200">{column.title}</h3>
              <ul className="space-y-1.5 text-sm text-slate-400">
                {column.links.map((link, j) => (
                  <li key={j}>
                    <FooterAnchor link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p className="text-center text-xs font-medium text-slate-400">{renderCopyright(footer.copyright)}</p>
      </div>
    </footer>
  );
};

export default PublicFooter;
