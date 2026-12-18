const config = require('../Config');

/**
 * Cookies de sesión. HttpOnly: JavaScript (y por tanto un XSS) no puede leerlas.
 * SameSite: el navegador no las envía desde otros sitios (CSRF).
 */
const ACCESS_COOKIE = 'ceis_access';
const REFRESH_COOKIE = 'ceis_refresh';
/** El refresh token solo viaja a las rutas que lo usan. */
const REFRESH_PATH = '/api/auth';

const base = () => ({ httpOnly: true, secure: config.auth.cookieSecure, sameSite: config.auth.cookieSameSite });

const setSessionCookies = (res, { accessToken, refreshToken }) => {
  const maxAge = config.auth.sessionSeconds * 1000;
  // La cookie dura lo que la sesión; el JWT que contiene vence antes y se renueva
  res.cookie(ACCESS_COOKIE, accessToken, { ...base(), path: '/api', maxAge });
  if (refreshToken) res.cookie(REFRESH_COOKIE, refreshToken, { ...base(), path: REFRESH_PATH, maxAge });
};

const clearSessionCookies = (res) => {
  res.clearCookie(ACCESS_COOKIE, { ...base(), path: '/api' });
  res.clearCookie(REFRESH_COOKIE, { ...base(), path: REFRESH_PATH });
};

const readCookie = (req, name) => {
  for (const part of (req.headers.cookie || '').split(';')) {
    const at = part.indexOf('=');
    // Los valores propios son base64url: no necesitan decodificarse
    if (at > 0 && part.slice(0, at).trim() === name) return part.slice(at + 1).trim();
  }
  return null;
};

const readAccessToken = (req) => readCookie(req, ACCESS_COOKIE);
const readRefreshToken = (req) => readCookie(req, REFRESH_COOKIE);

module.exports = { setSessionCookies, clearSessionCookies, readAccessToken, readRefreshToken, ACCESS_COOKIE, REFRESH_COOKIE };
