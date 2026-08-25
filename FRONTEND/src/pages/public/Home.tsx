import React from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  Calendar,
  Newspaper,
  ArrowRight,
  Send,
  Users,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ROUTES } from '@/routes/routes';

export const Home: React.FC = () => {
  const quickLinks = [
    {
      title: 'Portal SIA UdeC',
      description: 'Consulta de notas, horarios y matrícula académica.',
      url: 'https://sia.unicartagena.edu.co',
      color: 'from-blue-600 to-indigo-600',
    },
    {
      title: 'Campus Virtual',
      description: 'Aulas virtuales y entrega de actividades evaluativas.',
      url: 'https://aulavirtual.unicartagena.edu.co',
      color: 'from-emerald-600 to-teal-600',
    },
    {
      title: 'Correo Institucional',
      description: 'Bandeja de entrada oficial de la Universidad de Cartagena.',
      url: 'https://mail.google.com/a/unicartagena.edu.co',
      color: 'from-rose-600 to-pink-600',
    },
  ];

  const upcomingEvents = [
    {
      title: 'Semana de Ingeniería de Sistemas 2026',
      date: '15 - 19 Septiembre, 2026',
      location: 'Auditorio Piedra de Bolívar',
      category: 'Congreso',
      description: 'Conferencias magistrales, feria de proyectos y torneos de programación.',
    },
    {
      title: 'Hackathon CEIS: Soluciones para Cartagena',
      date: '28 Agosto, 2026',
      location: 'Laboratorios de Sistemas',
      category: 'Competencia',
      description: '48 horas desarrollando tecnología de impacto social y cívico.',
    },
  ];

  const recentNews = [
    {
      title: 'Apertura del calendario de adiciones y cancelaciones 2026-II',
      date: '20 Agosto, 2026',
      tag: 'Académico',
      excerpt: 'Conoce los plazos y el procedimiento oficial ante el comité curricular.',
    },
    {
      title: 'Convocatoria abierta para semilleros de investigación en IA y Software',
      date: '18 Agosto, 2026',
      tag: 'Investigación',
      excerpt: 'Postúlate a los grupos de investigación categorizados por MinCiencias en la facultad.',
    },
  ];

  return (
    <div className="space-y-16 py-8 sm:py-12">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-br from-[#0f4c81] via-[#1c8793] to-[#003366] text-white p-8 sm:p-14 overflow-hidden shadow-2xl">
          {/* Background shapes */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-[#32c5af]/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Portal Oficial Estudiantil · Universidad de Cartagena</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Bienvenido al Hub de{' '}
              <span className="bg-gradient-to-r from-amber-300 to-teal-200 bg-clip-text text-transparent">
                Ingeniería de Sistemas
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              Plataforma de información, recursos académicos, eventos y gestión estudiantil liderada
              por el <strong>Consejo Estudiantil de Ingeniería de Sistemas (CEIS)</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to={ROUTES.register}>
                <Button
                  size="lg"
                  className="bg-white text-[#0f4c81] hover:bg-slate-100 shadow-xl font-bold"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Unirse a la Comunidad
                </Button>
              </Link>
              <Link to={ROUTES.curriculum}>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 text-white hover:bg-white/10 font-semibold"
                  leftIcon={<BookOpen className="w-4 h-4" />}
                >
                  Ver Pensum
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Accesos Rápidos Institucionales */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
              Accesos Directos Universitarios
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Herramientas esenciales del día a día para el estudiante UdeC
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickLinks.map((link) => (
            <a
              key={link.title}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="group block p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-[#1c8793]/40 transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${link.color} flex items-center justify-center text-white shadow-md`}
                >
                  <GraduationCap className="w-5 h-5" />
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-[#1c8793] transition-colors" />
              </div>
              <h3 className="font-bold text-slate-800 text-base group-hover:text-[#1c8793] transition-colors">
                {link.title}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{link.description}</p>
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
                <Calendar className="w-5 h-5 text-[#1c8793]" />
                <h2 className="text-xl font-bold text-slate-800">Próximos Eventos</h2>
              </div>
              <Link
                to={ROUTES.events}
                className="text-xs font-semibold text-[#1c8793] hover:underline flex items-center gap-1"
              >
                Ver todos <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3.5">
              {upcomingEvents.map((evt) => (
                <Card key={evt.title} className="p-5 hover:border-[#1c8793]/40">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Badge variant="primary" className="mb-2">
                        {evt.category}
                      </Badge>
                      <h3 className="font-bold text-slate-800 text-sm sm:text-base">{evt.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">{evt.description}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mt-3 font-medium">
                        <span>📅 {evt.date}</span>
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
                <Newspaper className="w-5 h-5 text-[#1c8793]" />
                <h2 className="text-xl font-bold text-slate-800">Comunicados y Noticias</h2>
              </div>
              <Link
                to={ROUTES.news}
                className="text-xs font-semibold text-[#1c8793] hover:underline flex items-center gap-1"
              >
                Ver todas <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3.5">
              {recentNews.map((news) => (
                <Card key={news.title} className="p-5 hover:border-[#1c8793]/40">
                  <Badge variant="warning" className="mb-2">
                    {news.tag}
                  </Badge>
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base">{news.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{news.excerpt}</p>
                  <div className="text-[11px] text-slate-400 mt-3 font-medium">
                    <span>Publicado el {news.date}</span>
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
            <div className="inline-flex items-center gap-1.5 text-xs text-[#32c5af] font-semibold">
              <Users className="w-4 h-4" />
              <span>Representación y Acompañamiento Estudiantil</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">¿Tienes dudas, peticiones o propuestas?</h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
              El CEIS es tu voz ante el comité curricular y el consejo de facultad. Contáctanos o
              radica tu solicitud para brindarte apoyo académico y administrativo.
            </p>
          </div>
          <Link to={ROUTES.contact} className="shrink-0">
            <Button
              size="md"
              className="bg-gradient-to-r from-[#1c8793] to-[#4677ea] hover:opacity-90 font-bold px-6"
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
