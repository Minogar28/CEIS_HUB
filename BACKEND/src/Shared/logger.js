const config = require('../Config');

/**
 * Logger mínimo: JSON en producción (lo ingiere cualquier agregador), texto en dev,
 * silencioso en test para no ensuciar la salida de Jest.
 */
const write = (level, message, meta = {}) => {
  if (config.isTest && level !== 'error') return;
  if (config.isTest && process.env.LOG_TEST_ERRORS !== 'true') return;
  const out = level === 'error' ? console.error : console.log; // eslint-disable-line no-console
  if (config.isProduction) {
    out(JSON.stringify({ level, time: new Date().toISOString(), message, ...meta }));
  } else {
    const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    out(`[${level}] ${message}${extra}`);
  }
};

module.exports = {
  info: (message, meta) => write('info', message, meta),
  warn: (message, meta) => write('warn', message, meta),
  error: (message, meta) => write('error', message, meta),
};
