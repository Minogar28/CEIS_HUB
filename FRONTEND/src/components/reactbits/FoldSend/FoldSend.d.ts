import type { FC } from 'react';

export interface FoldSendProps {
  /** Se llama antes de despegar; si devuelve `false` el botón no hace nada (p. ej. formulario inválido). */
  beforeSend?: () => boolean | Promise<boolean>;
  onSend?: () => void | Promise<void>;
  onSuccess?: () => void;
  onError?: (reason: unknown) => void;
  label?: string;
  pendingLabel?: string;
  successLabel?: string;
  retryLabel?: string;
  failedLabel?: string;
  background?: string;
  color?: string;
  successColor?: string;
  errorColor?: string;
  width?: number;
  height?: number;
  radius?: number;
  foldDuration?: number;
  flightDuration?: number;
  resetDelay?: number;
  disabled?: boolean;
  className?: string;
}

declare const FoldSend: FC<FoldSendProps>;
export default FoldSend;
