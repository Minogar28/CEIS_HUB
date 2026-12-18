import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';
import { useSiteSection } from '@/hooks/useSiteModules';
import { ContactSection } from '@/pages/about/components/AboutSections';
import { ContactForm } from '@/pages/about/components/ContactForm';
import { useContactForm } from '@/pages/about/hooks/useContactForm';

/**
 * Oficina del CEIS y formulario de contacto, desplegados en el inicio. Usa la misma sección
 * ("Sobre el CEIS" → contacto) y el mismo formulario que esa página: se edita en un solo lugar.
 */
const ContactPanel: React.FC = () => {
  const section = useSiteSection('about', 'contact');
  const contact = useContactForm();
  if (!section) return <Skeleton className="h-96 rounded-3xl" />;
  return (
    <ContactSection section={section}>
      <ContactForm contact={contact} />
    </ContactSection>
  );
};

export default ContactPanel;
