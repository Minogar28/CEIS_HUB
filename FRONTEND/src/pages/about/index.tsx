import React from 'react';
import { CheckCircle2, Download, Mail, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { RepresentativesGrid } from '@/components/ceis/RepresentativesGrid';
import { mediaUrl } from '@/helpers/media';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { COMMITTEES, COUNCIL_DOCUMENTS, DIRECTORATES } from '@/data/ceisInfo';
import { useAboutCeis } from './hooks/useAboutCeis';
import { PILLARS } from './helpers/about';
import { BoardMemberCard } from './components/BoardMemberCard';
import { ContactForm } from './components/ContactForm';

export const AboutCeis: React.FC = () => {
  const { period, boardMembers, representatives, isLoadingBoard, form, submitContact } = useAboutCeis();

  return (
    <>
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
        {/* Hero Section */}
        <section className="relative rounded-3xl bg-gradient-to-br from-ceis-dark via-ceis-primary to-udec-blue text-white p-8 sm:p-14 overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl space-y-4">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Consejo Estudiantil de Ingeniería de Sistemas (CEIS)
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
              Somos el órgano representativo, democrático y autónomo de los estudiantes de
              Ingeniería de Sistemas de la <strong>Universidad de Cartagena</strong>. Trabajamos por
              la excelencia académica, la defensa de los derechos estudiantiles y la innovación
              tecnológica.
            </p>
          </div>
        </section>

        {/* Pilares / Misión & Visión */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">
              Nuestros Pilares Fundamentales
            </h2>
            <p className="text-xs sm:text-sm text-fg-muted">
              Principios que orientan cada acción, proyecto y representación del CEIS
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((pillar) => (
              <Card key={pillar.title} className="p-6 space-y-3 hover:border-ceis-primary/40">
                <div
                  className={`w-10 h-10 rounded-xl ${pillar.iconClass} flex items-center justify-center`}
                >
                  <pillar.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-fg">{pillar.title}</h3>
                <p className="text-xs text-fg-muted leading-relaxed">{pillar.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Directorio de la Mesa Directiva */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">
                Mesa Directiva{period ? ` · Periodo ${period.name}` : ''}
              </h2>
              <p className="text-xs sm:text-sm text-fg-muted mt-0.5">
                {period?.description || 'Representantes elegidos democráticamente por la asamblea de estudiantes'}
              </p>
            </div>
            <Badge variant="primary" className="self-start sm:self-auto">
              {boardMembers.length} Representante{boardMembers.length === 1 ? '' : 's'} Activo
              {boardMembers.length === 1 ? '' : 's'}
            </Badge>
          </div>

          {isLoadingBoard && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="p-6 space-y-3">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                </Card>
              ))}
            </div>
          )}

          {period?.groupPhoto && (
            <figure className="overflow-hidden rounded-2xl border border-border">
              <img
                src={mediaUrl(period.groupPhoto)}
                alt={`Mesa Directiva del periodo ${period.name}`}
                className="aspect-[21/9] w-full object-cover"
                loading="lazy"
              />
            </figure>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {!isLoadingBoard &&
              boardMembers.map((member) => <BoardMemberCard key={member.id} member={member} />)}
          </div>
          {!isLoadingBoard && boardMembers.length === 0 && (
            <EmptyState title="Mesa directiva en conformación" description="Pronto publicaremos a los integrantes del periodo vigente." />
          )}
        </section>

        {representatives.length > 0 && (
          <section className="space-y-6" aria-labelledby="representantes">
            <div className="border-b border-border pb-4">
              <h2 id="representantes" className="text-2xl sm:text-3xl font-extrabold text-fg">
                Representantes por semestre
              </h2>
              <p className="text-xs sm:text-sm text-fg-muted mt-0.5">
                Tu voz ante el consejo: busca a quien representa tu semestre y jornada.
              </p>
            </div>
            <RepresentativesGrid representatives={representatives} />
          </section>
        )}

        {/* Direcciones del CEIS */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">Direcciones del CEIS</h2>
            <p className="text-xs sm:text-sm text-fg-muted">
              Áreas estratégicas de gestión permanente, cada una representada por su emblema oficial
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {DIRECTORATES.map((dir) => (
              <Card
                key={dir.id}
                className="p-5 flex flex-col items-center text-center gap-3 hover:border-ceis-primary/40 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <img
                  src={dir.logoUrl}
                  alt={`Emblema de la ${dir.name}`}
                  className="w-24 h-24 rounded-full object-cover shadow-md"
                  loading="lazy"
                />
                <h3 className="font-bold text-sm text-fg leading-snug">{dir.name}</h3>
                <p className="text-xs text-fg-muted leading-relaxed">{dir.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Comités de Trabajo */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">
              Comités de Trabajo Especializados
            </h2>
            <p className="text-xs sm:text-sm text-fg-muted">
              Equipos de estudiantes voluntarios enfocados en áreas estratégicas del programa
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COMMITTEES.map((com) => (
              <Card key={com.id} className="p-6 space-y-4">
                <div className="space-y-1">
                  <Badge variant="primary" className="mb-1">
                    Líder: {com.leader}
                  </Badge>
                  <h3 className="font-bold text-base text-fg">{com.name}</h3>
                  <p className="text-xs text-fg-muted leading-relaxed">{com.description}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-border">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-fg-subtle block">
                    Responsabilidades Clave:
                  </span>
                  <ul className="space-y-1.5 text-xs text-fg-muted">
                    {com.responsibilities.map((resp, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-ceis-primary shrink-0 mt-0.5" />
                        <span>{resp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Estatutos y Documentos Descargables */}
        <section className="space-y-6">
          <div className="border-b border-border pb-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">Estatutos y Normatividad</h2>
            <p className="text-xs sm:text-sm text-fg-muted mt-0.5">
              Documentos oficiales y reglamentarios de consulta pública para la comunidad
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COUNCIL_DOCUMENTS.map((doc) => (
              <Card
                key={doc.id}
                className="p-6 flex flex-col justify-between hover:border-ceis-primary/40"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">{doc.category}</Badge>
                    <span className="text-[11px] text-fg-subtle font-medium">{doc.fileSize}</span>
                  </div>
                  <h3 className="font-bold text-sm text-fg leading-snug">{doc.title}</h3>
                  <p className="text-xs text-fg-muted leading-relaxed">{doc.description}</p>
                </div>

                <div className="pt-4 mt-4 border-t border-border">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                    className="w-full text-xs font-semibold"
                    onClick={() => toast.info(`Descarga simulada de: ${doc.title}`)}
                  >
                    Descargar Documento
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Ubicación y Formulario de Contacto Directo */}
        <section className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 border border-slate-800 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            {/* Info de Ubicación */}
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold">Oficina del CEIS en Campus</h2>
                <p className="text-xs sm:text-sm text-fg-subtle leading-relaxed">
                  Visítanos en la oficina estudiantil de la Facultad de Ingeniería o escríbenos
                  directamente a través de este formulario para cualquier inquietud o propuesta
                  académica.
                </p>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-ceis-secondary shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-white">Campus Piedra de Bolívar</strong>
                    <span className="text-fg-subtle">
                      Av. del Consulado, Calle 30 #48-152, Bloque de Ingeniería · Cartagena,
                      Colombia
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-ceis-secondary shrink-0" />
                  <div>
                    <strong className="block text-white">Correo Oficial</strong>
                    <span className="text-fg-subtle">ceis@unicartagena.edu.co</span>
                  </div>
                </div>
              </div>
            </div>

            <ContactForm form={form} onSubmit={submitContact} />
          </div>
        </section>
      </div>
    </>
  );
};

export default AboutCeis;
