/** Fechas civiles de Colombia (UTC-5 todo el año), sin depender de la zona del servidor. */
const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' });

/** AAAA-MM-DD del instante dado (por defecto, ahora). */
const toDateOnly = (instant = new Date()) => formatter.format(instant);

const addDays = (dateOnly, days) => {
  const date = new Date(`${dateOnly}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

/** Instante en que empieza ese día en Colombia. */
const startOfDay = (dateOnly) => new Date(`${dateOnly}T00:00:00-05:00`);

module.exports = { toDateOnly, addDays, startOfDay };
