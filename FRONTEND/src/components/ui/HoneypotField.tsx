import type { UseFormRegister, FieldValues, Path } from 'react-hook-form';

export interface HoneypotFieldProps<T extends FieldValues> {
  register: UseFormRegister<T>;
  name?: Path<T>;
  label?: string;
}

/**
 * Campo trampa honeypot para capturar bots automatizados.
 * Renderiza un input real en el DOM posicionado fuera de pantalla,
 * con tabIndex={-1}, autoComplete="off" y aria-hidden="true".
 */
export function HoneypotField<T extends FieldValues>({
  register,
  name = 'website' as Path<T>,
  label = 'Sitio web',
}: HoneypotFieldProps<T>) {
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      className="absolute -left-[9999px] -top-[9999px] opacity-0 pointer-events-none select-none h-0 w-0 overflow-hidden"
    >
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        {...register(name)}
      />
    </div>
  );
}

export default HoneypotField;
