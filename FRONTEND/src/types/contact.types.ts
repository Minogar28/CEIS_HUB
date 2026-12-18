export type ContactMessageStatus = 'nuevo' | 'leido' | 'archivado';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactMessage extends ContactPayload {
  id: string;
  status: ContactMessageStatus;
  createdAt: string;
  updatedAt?: string;
}
