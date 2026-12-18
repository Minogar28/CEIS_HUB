export interface DriveFolder {
  id: string;
  name: string;
  /** Ruta legible desde la carpeta raíz: «CEIS / Actas». */
  path: string;
  url?: string;
}

export interface GoogleIntegrationStatus {
  configured: boolean;
  credentialsSource: 'env' | 'panel' | null;
  clientId: string | null;
  hasClientSecret: boolean;
  redirectUri: string;
  encryptionReady: boolean;
  connected: boolean;
  accountEmail: string | null;
  connectedAt: string | null;
  rootFolderId: string | null;
  documentsFolderId: string | null;
  formsFolderId: string | null;
  folders: DriveFolder[];
  syncedAt: string | null;
  syncError: string | null;
}

export interface GoogleIntegrationPayload {
  clientId?: string;
  clientSecret?: string;
  rootFolderId?: string | null;
  documentsFolderId?: string | null;
  formsFolderId?: string | null;
}

export type GoogleFileKind = 'document' | 'spreadsheet' | 'presentation';

export interface GoogleFile {
  id: string;
  name: string;
  mimeType?: string;
  url: string;
  modifiedAt?: string;
}

export interface GoogleFolders {
  connected: boolean;
  defaultFolderId: string | null;
  folders: DriveFolder[];
}
