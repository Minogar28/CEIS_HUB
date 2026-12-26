import React from 'react';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { useSiteSection, useSiteSections } from '@/hooks/useSiteModules';
import { ContactBanner } from '@/pages/home/components/ContactBanner';
import type { SiteSection } from '@/types/site.types';
import { useAboutCeis } from './hooks/useAboutCeis';
import {
  AboutHero,
  BoardSection,
  CommitteesSection,
  DirectoratesSection,
  DocumentsSection,
  HistorySection,
  Pillars,
  RepresentativesSection,
} from './components/AboutSections';

/** Sobre el CEIS: el orden, la visibilidad y los textos se editan en Configuración. */
export const AboutCeis: React.FC = () => {
  const about = useAboutCeis();
  // La invitación a contactar es la misma del inicio; al desplegarla sale esta oficina y el formulario
  const contactInvite = useSiteSection('home', 'contact');
  const sections = (useSiteSections('about') ?? []).filter((s) => s.visible);

  const render = (section: SiteSection) => {
    switch (section.key) {
      case 'hero':
        return <AboutHero section={section} />;
      case 'pillars':
        return <Pillars section={section} />;
      case 'history':
        return <HistorySection section={section} />;
      case 'board':
        return <BoardSection section={section} period={about.period} members={about.boardMembers} isLoading={about.isLoadingBoard} />;
      case 'representatives':
        return <RepresentativesSection section={section} representatives={about.representatives} />;
      case 'directorates':
        return <DirectoratesSection section={section} />;
      case 'committees':
        return <CommitteesSection section={section} members={about.boardMembers} representatives={about.representatives} />;
      case 'documents':
        return <DocumentsSection section={section} documents={about.documents} />;
      case 'contact':
        return <ContactBanner section={contactInvite?.title ? contactInvite : section} panelId="contacto-sobre-ceis" />;
      default:
        return null;
    }
  };

  return (
    <>
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
        {!sections.some((s) => s.key === 'hero') && <h1 className="sr-only">Sobre el CEIS</h1>}
        {sections.map((section) => (
          <React.Fragment key={section.key}>{render(section)}</React.Fragment>
        ))}
      </div>
    </>
  );
};

export default AboutCeis;
