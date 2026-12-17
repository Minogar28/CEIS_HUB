export interface BoardMember {
  id: string;
  name: string;
  role: string;
  semester: number;
  email: string;
  bio: string;
  avatar?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  isExecutive?: boolean;
  /** Posición en el organigrama (menor = primero). */
  order: number;
}

export interface Committee {
  id: string;
  name: string;
  leader: string;
  description: string;
  responsibilities: string[];
  iconName: string;
}

export interface Directorate {
  id: string;
  name: string;
  logoUrl: string;
  description: string;
}

export interface CouncilDocument {
  id: string;
  title: string;
  category: 'Estatutos' | 'Reglamentos' | 'Actas' | 'Guías';
  date: string;
  fileSize: string;
  downloadUrl: string;
  description: string;
}
