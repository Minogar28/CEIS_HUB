import React from 'react';
import type { AcademicEvent } from '@/types/events.types';
import { useEventRegistration } from '../hooks/useEventRegistration';
import { EventDetailModal } from './EventDetailModal';
import { EventRegistrationModal } from './EventRegistrationModal';

export interface EventDialogsProps {
  viewing: AcademicEvent | null;
  onCloseDetail: () => void;
  registration: ReturnType<typeof useEventRegistration>;
}

/** Detalle e inscripción de un evento, compartidos por la página de eventos y el calendario. */
export const EventDialogs: React.FC<EventDialogsProps> = ({ viewing, onCloseDetail, registration }) => (
  <>
    {viewing && (
      <EventDetailModal
        event={viewing}
        onClose={onCloseDetail}
        onRegister={(event) => {
          onCloseDetail();
          registration.setRegisteringEvent(event);
        }}
      />
    )}
    {registration.registeringEvent && (
      <EventRegistrationModal
        event={registration.registeringEvent}
        form={registration.form}
        onSubmit={registration.submitRegistration}
        onClose={() => registration.setRegisteringEvent(null)}
      />
    )}
  </>
);
