import React from 'react';
import { HeroCarousel } from '@/components/ui/HeroCarousel';
import { useSiteSections } from '@/hooks/useSiteModules';
import type { SiteSection } from '@/types/site.types';
import { useHome } from './hooks/useHome';
import { pairNeighbours } from './helpers/home';
import { ContactBanner } from './components/ContactBanner';
import { EventsAgenda } from './components/EventsAgenda';
import { FormsSection, MemoriesSection } from './components/HomeSections';
import { NewsDigest } from './components/NewsDigest';

/** Portada: el orden, la visibilidad y los textos de cada sección se editan en Configuración. */
export const Home: React.FC = () => {
  const { heroSlides, recentNews, upcomingEvents, openForms, memories, isLoading, hasError, reload } = useHome();
  const sections = (useSiteSections('home') ?? []).filter((s) => s.visible);

  const render = (section: SiteSection) => {
    switch (section.key) {
      case 'hero':
        return <HeroCarousel slides={heroSlides} label="Bienvenida y noticias destacadas" />;
      case 'events':
        return <EventsAgenda section={section} events={upcomingEvents} isLoading={isLoading} hasError={hasError} onRetry={reload} />;
      case 'news':
        return <NewsDigest section={section} news={recentNews} isLoading={isLoading} hasError={hasError} onRetry={reload} />;
      case 'contact':
        return <ContactBanner section={section} />;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      <h1 className="sr-only">Inicio — Hub de Ingeniería de Sistemas CEIS UdeC</h1>
      {pairNeighbours(sections).map((group) => (
        <div key={group.map((s) => s.key).join('-')} className={group.length > 1 ? 'grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16' : undefined}>
          {group.map((section) => (
            <React.Fragment key={section.key}>{render(section)}</React.Fragment>
          ))}
        </div>
      ))}
      {memories.length > 0 && <MemoriesSection photos={memories} />}
      {openForms.length > 0 && <FormsSection forms={openForms} />}
    </div>
  );
};

export default Home;
