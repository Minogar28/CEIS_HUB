import { buttonClasses } from '@/components/ui/buttonStyles';
import React from 'react';
import { Archive, Mail, MailOpen } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatDate } from '@/helpers/utils';
import type { ContactMessage, ContactMessageStatus } from '@/types/contact.types';
import { CONTACT_STATUS_META } from '../helpers/contact';

export interface ContactMessageModalProps {
  message: ContactMessage;
  canManage: boolean;
  onClose: () => void;
  onSetStatus: (message: ContactMessage, status: ContactMessageStatus) => void;
}

export const ContactMessageModal: React.FC<ContactMessageModalProps> = ({
  message,
  canManage,
  onClose,
  onSetStatus,
}) => (
  <Modal
    open
    onClose={onClose}
    size="lg"
    title={message.subject}
    description={`${message.name} · ${message.email} · ${formatDate(message.createdAt)}`}
    footer={
      <>
        {canManage && message.status !== 'archivado' && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Archive className="w-4 h-4" />}
            onClick={() => onSetStatus(message, 'archivado')}
          >
            Archivar
          </Button>
        )}
        {canManage && message.status !== 'nuevo' && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<MailOpen className="w-4 h-4" />}
            onClick={() => onSetStatus(message, 'nuevo')}
          >
            Marcar como no leído
          </Button>
        )}
        <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className={buttonClasses({ size: 'sm' })}>
          <Mail className="w-4 h-4" aria-hidden />
          Responder
        </a>
      </>
    }
  >
    <Badge variant={CONTACT_STATUS_META[message.status].variant} className="mb-3">
      {CONTACT_STATUS_META[message.status].label}
    </Badge>
    <p className="text-sm text-fg whitespace-pre-line leading-relaxed">{message.message}</p>
  </Modal>
);

export default ContactMessageModal;
