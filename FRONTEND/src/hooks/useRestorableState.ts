import { useEffect, useState } from 'react';
import { useNavigationType } from 'react-router-dom';

const read = (key: string) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

/** Estado que vuelve como estaba al regresar con «Atrás» (p. ej. el mes del calendario); al entrar de nuevo, parte de cero. */
export function useRestorableState(key: string, initial: string) {
  const navigation = useNavigationType();
  const [value, setValue] = useState(() => (navigation === 'POP' ? (read(key) ?? initial) : initial));

  useEffect(() => {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      /* sin almacenamiento solo se pierde la comodidad */
    }
  }, [key, value]);

  return [value, setValue] as const;
}
