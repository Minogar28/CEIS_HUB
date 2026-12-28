import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Mail } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { renderCopyright, useSiteFooter } from '@/hooks/useSiteFooter';
import type { FooterLink } from '@/types/site.types';
import { SiteMascot } from './SiteMascot';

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
      {...(link.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
    >
      {link.label}
      {!link.url.startsWith('mailto:') && <ExternalLink className="h-3 w-3" aria-hidden />}
    </a>
  );

/** Pie de página institucional. Su contenido sale de la BD y se edita en Configuración. */
export const PublicFooter: React.FC = () => {
  // Mientras llega (o si no hay nada guardado) solo se ve la marca
  const footer = useSiteFooter() ?? { description: '', addressLines: [], contactEmail: '', whatsappUrl: '', columns: [], copyright: '' };

  return (
    <footer className="border-t border-footer-line bg-footer pt-10 pb-2 text-white sm:pt-12 sm:pb-24 lg:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 grid grid-cols-2 gap-x-6 gap-y-8 border-b border-footer-line pb-8 sm:mb-8 md:grid-cols-4 md:gap-8">
          <div className="col-span-2 space-y-3">
            <BrandMark tone="inverse" />
            {footer.description && <p className="max-w-md text-sm text-footer-muted">{footer.description}</p>}
            {footer.addressLines.length > 0 && (
              <address className="text-xs not-italic text-footer-muted">
                {footer.addressLines.map((line, i) => (
                  <p key={i} className={i === 0 ? 'font-medium text-footer-text' : undefined}>
                    {line}
                  </p>
                ))}
              </address>
            )}
            {footer.contactEmail && (
              <a href={`mailto:${footer.contactEmail}`} className={`${linkClass} text-sm text-footer-text`}>
                <Mail className="h-3.5 w-3.5" aria-hidden /> {footer.contactEmail}
              </a>
            )}
          </div>

          {footer.columns.map((column, i) => (
            <nav key={i} aria-label={column.title} className="space-y-2.5">
              <h3 className="text-sm font-semibold text-footer-heading">{column.title}</h3>
              <ul className="space-y-2.5 text-sm text-footer-muted sm:space-y-1.5">
                {column.links.map((link, j) => (
                  <li key={j}>
                    <FooterAnchor link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {footer.copyright && <p className="text-center text-xs font-medium text-footer-muted">{renderCopyright(footer.copyright)}</p>}

        {/* Solo en celulares: en pantallas más anchas sale en la barra */}
        <SiteMascot placement="footer" />
      </div>
    </footer>
  );
};

export default PublicFooter;
