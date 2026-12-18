export type FormStatus = 'borrador' | 'publicado' | 'cerrado';
export type QuestionType = 'short' | 'paragraph' | 'choice' | 'checkbox' | 'dropdown' | 'scale' | 'date';

export interface FormQuestion {
  id: string;
  title: string;
  description: string;
  type: QuestionType;
  required: boolean;
  options: string[];
  scaleMax?: number;
  lowLabel?: string;
  highLabel?: string;
}

export interface FormDefinition {
  id: string;
  title: string;
  description: string;
  questions: FormQuestion[];
  status: FormStatus;
  showOnSite: boolean;
  googleFormId: string | null;
  responderUrl: string | null;
  editUrl: string | null;
  responses: number;
  hasUnpublishedChanges: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FormPayload {
  title: string;
  description: string;
  questions: FormQuestion[];
  showOnSite: boolean;
}

export interface PublicForm {
  id: string;
  title: string;
  description: string;
  url: string;
}
