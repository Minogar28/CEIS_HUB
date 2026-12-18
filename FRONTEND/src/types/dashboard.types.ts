/**
 * GET /api/dashboard/stats — el backend solo incluye las claves que el usuario
 * puede ver según sus permisos.
 */
export interface DashboardStats {
  seedbeds?: number;
  applications?: number;
  users?: number;
  roles?: number;
  documents?: number;
  news?: number;
  events?: number;
  boardMembers?: number;
  contactMessages?: number;
  boardPeriods?: number;
  representatives?: number;
  curricula?: number;
}
