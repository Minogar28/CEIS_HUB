import React from 'react';
import { formatDate, formatDateRange } from '@/helpers/utils';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  GraduationCap,
  Newspaper,
  Send,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { HeroCarousel } from '@/components/ui/HeroCarousel';
import { ROUTES } from '@/routes/routes';
import { useHome } from './hooks/useHome';
import { QUICK_LINKS } from './helpers/home';

export const Home: React.FC = () => {
  const { heroSlides, recentNews, upcomingEvents } = useHome();

  return (
    <div className="space-y-16 py-8 sm:py-12">
      {/* Hero Section: bienvenida + noticias destacadas en carrusel con autoplay */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="sr-only">Inicio — Hub de Ingeniería de Sistemas CEIS UdeC</h1>
        <HeroCarousel slides={heroSlides} label="Bienvenida y noticias destacadas" />
      </section>

      {/* Accesos Rápidos Institucionales */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-fg tracking-tight">
              Accesos Directos Universitarios
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">
              Herramientas esenciales del día a día para el estudiante UdeC
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {QUICK_LINKS.map((link) => (
            <a
              key={link.title}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="group block p-6 rounded-2xl bg-surface border border-border/80 shadow-xs hover:shadow-xl hover:border-ceis-primary/40 transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${link.color} flex items-center justify-center text-white shadow-md`}
                >
                  <GraduationCap className="w-5 h-5" />
                </div>
                <ExternalLink className="w-4 h-4 text-fg-subtle group-hover:text-ceis-primary transition-colors" />
              </div>
              <h3 className="font-bold text-fg text-base group-hover:text-ceis-primary transition-colors">
                {link.title}
              </h3>
              <p className="text-xs text-fg-muted mt-1 leading-relaxed">{link.description}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Grid de Novedades y Próximos Eventos */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Próximos Eventos */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-ceis-primary" />
                <h2 className="text-xl font-bold text-fg">Próximos Eventos</h2>
              </div>
              <Link
                to={ROUTES.events}
                className="text-xs font-semibold text-ceis-primary hover:underline flex items-center gap-1"
              >
                Ver todos <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3.5">
              {upcomingEvents.length === 0 && (
                <p className="text-xs text-fg-muted">No hay eventos con inscripciones abiertas.</p>
              )}
              {upcomingEvents.map((evt) => (
                <Card key={evt.id} className="p-5 hover:border-ceis-primary/40">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Badge variant="primary" className="mb-2">
                        {evt.type}
                      </Badge>
                      <h3 className="font-bold text-fg text-sm sm:text-base">{evt.title}</h3>
                      <p className="text-xs text-fg-muted mt-1">{evt.description}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-fg-subtle mt-3 font-medium">
                        <span>📅 {formatDateRange(evt.startDate, evt.endDate)}</span>
                        <span>📍 {evt.location}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Noticias y Avisos */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-ceis-primary" />
                <h2 className="text-xl font-bold text-fg">Comunicados y Noticias</h2>
              </div>
              <Link
                to={ROUTES.news}
                className="text-xs font-semibold text-ceis-primary hover:underline flex items-center gap-1"
              >
                Ver todas <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3.5">
              {recentNews.map((news) => (
                <Card key={news.id} className="p-5 hover:border-ceis-primary/40">
                  <Badge variant="warning" className="mb-2">
                    {news.category}
                  </Badge>
                  <h3 className="font-bold text-fg text-sm sm:text-base">{news.title}</h3>
                  <p className="text-xs text-fg-muted mt-1">{news.excerpt}</p>
                  <div className="text-[11px] text-fg-subtle mt-3 font-medium">
                    <span>Publicado el {formatDate(news.publishedAt)}</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Banner de Contacto / PQRS con el CEIS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 border border-slate-800 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs text-ceis-secondary font-semibold">
              <Users className="w-4 h-4" />
              <span>Representación y Acompañamiento Estudiantil</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">¿Tienes dudas, peticiones o propuestas?</h2>
            <p className="text-xs sm:text-sm text-fg-subtle max-w-xl">
              El CEIS es tu voz ante el comité curricular y el consejo de facultad. Contáctanos o
              radica tu solicitud para brindarte apoyo académico y administrativo.
            </p>
          </div>
          <Link to={ROUTES.contact} className="shrink-0">
            <Button
              size="md"
              className="bg-gradient-to-r from-ceis-primary to-ceis-accent hover:opacity-90 font-bold px-6"
              leftIcon={<Send className="w-4 h-4" />}
            >
              Contactar al CEIS
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
