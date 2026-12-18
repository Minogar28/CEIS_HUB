import React from 'react';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { useSiteSections } from '@/hooks/useSiteModules';
import type { SiteSection } from '@/types/site.types';
import { useAboutCeis } from './hooks/useAboutCeis';
import { useContactForm } from './hooks/useContactForm';
import { ContactForm } from './components/ContactForm';
import {
  AboutHero,
  BoardSection,
  CommitteesSection,
  ContactSection,
  DirectoratesSection,
  DocumentsSection,
  Pillars,
  RepresentativesSection,
} from './components/AboutSections';

/** Sobre el CEIS: el orden, la visibilidad y los textos se editan en Configuración. */
export const AboutCeis: React.FC = () => {
  const about = useAboutCeis();
  const contact = useContactForm();
  const sections = (useSiteSections('about') ?? []).filter((s) => s.visible);

  const render = (section: SiteSection) => {
    switch (section.key) {
      case 'hero':
        return <AboutHero section={section} />;
      case 'pillars':
        return <Pillars section={section} />;
      case 'board':
        return <BoardSection section={section} period={about.period} members={about.boardMembers} isLoading={about.isLoadingBoard} />;
      case 'representatives':
        return <RepresentativesSection section={section} representatives={about.representatives} />;
      case 'directorates':
        return <DirectoratesSection section={section} />;
      case 'committees':
        return <CommitteesSection section={section} />;
      case 'documents':
        return <DocumentsSection section={section} documents={about.documents} />;
      case 'contact':
        return (
          <ContactSection section={section}>
            <ContactForm contact={contact} />
          </ContactSection>
        );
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
