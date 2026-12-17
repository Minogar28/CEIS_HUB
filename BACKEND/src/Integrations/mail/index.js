const nodemailer = require('nodemailer');
const config = require('../../Config');
const logger = require('../../Shared/logger');

/**
 * Envío de correo. Sin SMTP_HOST (dev/test) no se envía nada: el mensaje se
 * registra en el log y queda en `outbox` para que los tests lo inspeccionen.
 */
const outbox = [];

const transport = config.mail.host
  ? nodemailer.createTransport({
      host: config.mail.host,
      port: config.mail.port,
      secure: config.mail.port === 465,
      auth: config.mail.user ? { user: config.mail.user, pass: config.mail.password } : undefined,
    })
  : null;

const send = async ({ to, subject, text, html, replyTo }) => {
  const message = { from: config.mail.from, to, subject, text, html, replyTo };
  if (!transport) {
    outbox.push(message);
    if (outbox.length > 50) outbox.shift();
    logger.info(`[mail:dry-run] para=${to} asunto="${subject}"\n${text}`);
    return;
  }
  await transport.sendMail(message);
};

module.exports = { send, outbox };
