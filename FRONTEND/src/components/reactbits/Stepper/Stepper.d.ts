import type { ButtonHTMLAttributes, CSSProperties, FC, ReactNode } from 'react';

export interface StepProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
}

export interface StepperProps {
  children: ReactNode;
  /** Controlado: paso actual, desde 1. */
  step?: number;
  initialStep?: number;
  onStepChange?: (step: number) => void;
  onFinalStepCompleted?: () => void;
  indicator?: 'numbers' | 'dots' | 'bars';
  orientation?: 'horizontal' | 'vertical';
  transition?: 'slide' | 'fade' | 'none';
  linear?: boolean;
  disableStepIndicators?: boolean;
  showFooter?: boolean;
  backButtonText?: string;
  nextButtonText?: string;
  completeButtonText?: string;
  backButtonProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  nextButtonProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  completedContent?: ReactNode;
  theme?: 'dark' | 'light';
  accentColor?: string;
  frame?: boolean;
  radius?: number;
  width?: number | string;
  className?: string;
  contentClassName?: string;
  footerClassName?: string;
  style?: CSSProperties;
}

export const Step: FC<StepProps>;
declare const Stepper: FC<StepperProps>;
export default Stepper;
