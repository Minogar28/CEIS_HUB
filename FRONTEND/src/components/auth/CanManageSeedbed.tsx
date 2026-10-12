import React from 'react';
import { useSeedbedPolicy } from '@/hooks/useSeedbedPolicy';
import type { Seedbed } from '@/types/seedbeds.types';

export interface CanManageSeedbedProps {
  seedbed: Pick<Seedbed, 'tutors'>;
  /** Qué renderizar cuando no hay permiso. Por defecto, nada. */
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Hermano de <Can>, pero para autorización por propiedad de recurso: renderiza
 * a sus hijos solo si el usuario puede administrar ESTE semillero (admin
 * global o tutor asignado a él — ver src/lib/seedbedPolicy.ts).
 *
 * No se sobrecarga <Can> con esto a propósito: mezclar "permiso plano" y
 * "permiso sobre un recurso concreto" en un solo componente termina en una
 * API confusa con ramas condicionales según qué props llegaron.
 *
 *   <CanManageSeedbed seedbed={seedbed}>
 *     <Button>Editar</Button>
 *   </CanManageSeedbed>
 */
export const CanManageSeedbed: React.FC<CanManageSeedbedProps> = ({
  seedbed,
  fallback = null,
  children,
}) => {
  const { canManage } = useSeedbedPolicy(seedbed);
  return <>{canManage ? children : fallback}</>;
};

export default CanManageSeedbed;
