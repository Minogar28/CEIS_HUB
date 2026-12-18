import type { FC, ReactNode } from 'react';
type IconSvgElement = readonly (readonly [string, Record<string, string | number>])[];

export interface BranchedMenuChild {
  value: string;
  label: string;
  icon?: IconSvgElement | ReactNode;
  /** Si está, el item es un enlace real. */
  href?: string;
}

export interface BranchedMenuItem {
  label: string;
  value?: string;
  href?: string;
  children?: BranchedMenuChild[];
}

export interface BranchedMenuProps {
  items: BranchedMenuItem[];
  defaultOpen?: number | number[];
  /** Valor activo controlado (p. ej. la ruta actual). */
  active?: string;
  defaultActive?: string;
  onSelect?: (value: string, item: BranchedMenuChild | BranchedMenuItem) => void;
  onToggle?: (index: number, open: boolean) => void;
  color?: string;
  accentColor?: string;
  lineColor?: string;
  width?: number;
  rowHeight?: number;
  indent?: number;
  trunk?: number;
  radius?: number;
  lineWidth?: number;
  fontSize?: number;
  drawDuration?: number;
  foldDuration?: number;
  ariaLabel?: string;
  className?: string;
}

declare const BranchedMenu: FC<BranchedMenuProps>;
export default BranchedMenu;
