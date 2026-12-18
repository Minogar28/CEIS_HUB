export interface AuditEntry {
  id: string;
  /** "<módulo>.<acción>", p. ej. "news.update". */
  action: string;
  entity: string;
  entityId?: string;
  metadata: Record<string, unknown>;
  /** null: acción sin cuenta (p. ej. una inscripción pública). */
  user: { id: string; name: string; email: string } | null;
  createdAt: string;
}
