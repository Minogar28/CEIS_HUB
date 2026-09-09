import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Users,
  Shield,
  Code2,
  Download,
  Mail,
  MapPin,
  Send,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { HoneypotField } from '@/components/ui/HoneypotField';
import { COMMITTEES, COUNCIL_DOCUMENTS, DIRECTORATES } from '@/data/mockCeisData';
import { listBoardMembers } from '@/services/ceisService';
import type { BoardMember } from '@/types/ceis.types';
import { toApiError } from '@/lib/apiError';
import { contactSchema, type ContactFormValues } from '@/lib/validations/contact.schema';

export const AboutCeis: React.FC = () => {
  const [boardMembers, setBoardMembers] = useState<BoardMember[]>([]);
  const [isLoadingBoard, setIsLoadingBoard] = useState(true);

  useEffect(() => {
    let cancelled = false;

    listBoardMembers()
      .then((data) => {
        if (!cancelled) setBoardMembers(data);
      })
      .catch((error) => {
        if (!cancelled) toast.error(toApiError(error).message);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingBoard(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      website: '',
    },
  });

  const handleContactSubmit = async (values: ContactFormValues) => {
    // Si el honeypot viene lleno, simular éxito silencioso sin contactar a la API
    if (values.website) {
      toast.success('¡Mensaje enviado al Consejo Estudiantil! Te responderemos a la brevedad.');
      reset();
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 600));
    toast.success('¡Mensaje enviado al Consejo Estudiantil! Te responderemos a la brevedad.');
    reset();
  };

  return (
    <>
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Hero Section */}
      <section className="relative rounded-3xl bg-gradient-to-br from-[#0f4c81] via-[#1c8793] to-[#003366] text-white p-8 sm:p-14 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold">
            <Shield className="w-3.5 h-3.5 text-amber-300" />
            <span>Representación Oficial Estudiantil</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Consejo Estudiantil de Ingeniería de Sistemas (CEIS)
          </h1>

          <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
            Somos el órgano representativo, democrático y autónomo de los estudiantes de Ingeniería
            de Sistemas de la <strong>Universidad de Cartagena</strong>. Trabajamos por la excelencia
            académica, la defensa de los derechos estudiantiles y la innovación tecnológica.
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
          <Card className="p-6 space-y-3 hover:border-[#1c8793]/40">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-300 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-fg">Representación Genuina</h3>
            <p className="text-xs text-fg-muted leading-relaxed">
              Llevamos tu voz y peticiones ante el Comité Curricular, el Consejo de Facultad y la
              Decanatura para asegurar un trato justo y procesos transparentes.
            </p>
          </Card>

          <Card className="p-6 space-y-3 hover:border-[#1c8793]/40">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-fg">Impulso Tecnológico</h3>
            <p className="text-xs text-fg-muted leading-relaxed">
              Organizamos talleres de vanguardia, hackathons y creamos plataformas como CEIS HUB para
              potenciar las habilidades técnicas y de desarrollo de la comunidad.
            </p>
          </Card>

          <Card className="p-6 space-y-3 hover:border-[#1c8793]/40">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-300 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-fg">Comunidad y Bienestar</h3>
            <p className="text-xs text-fg-muted leading-relaxed">
              Fomentamos la integración mediante la Semana de Sistemas, torneos recreativos, monitorías
              entre pares y asesorías personalizadas.
            </p>
          </Card>
        </div>
      </section>

      {/* Directorio de la Mesa Directiva */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">
              Mesa Directiva (Periodo 2025 - 2026)
            </h2>
            <p className="text-xs sm:text-sm text-fg-muted mt-0.5">
              Representantes elegidos democráticamente por la asamblea de estudiantes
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {!isLoadingBoard && boardMembers.map((member) => (
            <Card
              key={member.id}
              className="p-6 flex flex-col justify-between hover:border-[#1c8793]/40 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="space-y-3">
                {/* Header Card */}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-[#1c8793] uppercase tracking-wider block">
                      {member.role}
                    </span>
                    <h3 className="font-bold text-base text-fg mt-0.5">{member.name}</h3>
                  </div>
                  <span className="text-[10px] font-bold text-fg-muted bg-surface-3 px-2 py-1 rounded-md">
                    Semestre {member.semester}
                  </span>
                </div>

                <p className="text-xs text-fg-muted leading-relaxed">{member.bio}</p>
              </div>

              {/* Footer Card con contacto */}
              <div className="pt-4 mt-4 border-t border-border flex items-center justify-between">
                <a
                  href={`mailto:${member.email}`}
                  className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-[#1c8793] font-medium"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span className="truncate max-w-[150px]">{member.email}</span>
                </a>

                <div className="flex items-center gap-2">
                  {member.githubUrl && (
                    <a
                      href={member.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-fg-subtle hover:text-fg p-1 flex items-center gap-1 text-xs"
                      title="GitHub"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {member.linkedinUrl && (
                    <a
                      href={member.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-fg-subtle hover:text-blue-600 dark:hover:text-blue-300 p-1 flex items-center gap-1 text-xs"
                      title="LinkedIn"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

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
              className="p-5 flex flex-col items-center text-center gap-3 hover:border-[#1c8793]/40 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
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
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1c8793] shrink-0 mt-0.5" />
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
          <h2 className="text-2xl sm:text-3xl font-extrabold text-fg">
            Estatutos y Normatividad
          </h2>
          <p className="text-xs sm:text-sm text-fg-muted mt-0.5">
            Documentos oficiales y reglamentarios de consulta pública para la comunidad
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COUNCIL_DOCUMENTS.map((doc) => (
            <Card key={doc.id} className="p-6 flex flex-col justify-between hover:border-[#1c8793]/40">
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
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1c8793]/20 text-[#32c5af] text-xs font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>Atención Presencial & Virtual</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">Oficina del CEIS en Campus</h2>
              <p className="text-xs sm:text-sm text-fg-subtle leading-relaxed">
                Visítanos en la oficina estudiantil de la Facultad de Ingeniería o escríbenos directamente
                a través de este formulario para cualquier inquietud o propuesta académica.
              </p>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#32c5af] shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white">Campus Piedra de Bolívar</strong>
                  <span className="text-fg-subtle">
                    Av. del Consulado, Calle 30 #48-152, Bloque de Ingeniería · Cartagena, Colombia
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#32c5af] shrink-0" />
                <div>
                  <strong className="block text-white">Correo Oficial</strong>
                  <span className="text-fg-subtle">ceis@unicartagena.edu.co</span>
                </div>
              </div>
            </div>
          </div>

          {/* Formulario de Mensaje */}
          <Card className="bg-slate-800/90 border-slate-700 p-6 sm:p-8 rounded-3xl shadow-xl text-fg">
            <h3 className="font-bold text-base text-white mb-4">Envía un Mensaje a la Mesa Directiva</h3>
            <form onSubmit={handleSubmit(handleContactSubmit)} className="space-y-3.5" noValidate>
              <HoneypotField register={register} />
              <Input
                placeholder="Tu Nombre Completo"
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                type="email"
                placeholder="Tu Correo Institucional (@unicartagena.edu.co)"
                error={errors.email?.message}
                {...register('email')}
              />
              <Input
                placeholder="Asunto (Ej: Duda sobre adiciones / Propuesta de taller)"
                error={errors.subject?.message}
                {...register('subject')}
              />
              <Textarea
                placeholder="Escribe tu mensaje o solicitud detallada..."
                rows={3}
                maxLength={1000}
                showCount
                error={errors.message?.message}
                {...register('message')}
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="w-full font-bold"
                rightIcon={<Send className="w-4 h-4" />}
              >
                Enviar Mensaje
              </Button>
            </form>
          </Card>
        </div>
      </section>
    </div>
    </>
  );
};

export default AboutCeis;
