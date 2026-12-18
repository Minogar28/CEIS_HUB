const crypto = require('crypto');
const config = require('../../Config');
const AppError = require('../../Shared/errors/AppError');
const { toDateOnly, addDays } = require('../../Shared/calendarDate');
const repository = require('../../Repositories/Analytics');

/** Módulos que se miden. Lista cerrada: nunca se guarda una ruta enviada por el cliente. */
const MODULES = ['home', 'news', 'events', 'calendar', 'seedbeds', 'curriculum', 'about', 'panel'];
const TOTAL = 'total';
const VISITOR = 'visitante';
/** Con varios roles cuenta el de mayor responsabilidad. */
const ROLE_PRIORITY = ['superadmin', 'admin-ceis', 'tutor'];

/** Recargar o volver atrás enseguida no es otra visita. */
const REPEAT_WINDOW_MS = 10 * 1000;
const MAX_VIEWS_PER_SESSION = 300;
const MAX_TRACKED_SESSIONS = 20000;
const MAX_RANGE_DAYS = 366;

/*
 * Memoria de las sesiones recientes, solo para no contar dos veces. La clave es un
 * hash con sal aleatoria por proceso y nunca se escribe en la base de datos.
 */
const salt = crypto.randomBytes(16);
const tracked = new Map();
const keyOf = (session, role, date) => crypto.createHash('sha256').update(salt).update(`${session}|${role}|${date}`).digest('base64');

const trackSession = (key) => {
  let state = tracked.get(key);
  if (!state) {
    if (tracked.size >= MAX_TRACKED_SESSIONS) tracked.delete(tracked.keys().next().value); // la más antigua
    state = { count: 0, lastByModule: new Map() };
    tracked.set(key, state);
  }
  return state;
};

const roleOf = (actor) => {
  if (!actor) return VISITOR;
  const slugs = actor.roleSlugs || [];
  return ROLE_PRIORITY.find((r) => slugs.includes(r)) || slugs.find((s) => s !== 'estudiante') || slugs[0] || VISITOR;
};

/** Público. Suma una vista al agregado del día, salvo repeticiones de la misma sesión. */
const recordView = async ({ module, session }, actor) => {
  const date = toDateOnly();
  const role = roleOf(actor);
  const companyId = actor ? actor.companyId : config.companyId;
  const state = trackSession(keyOf(session, role, date));

  const now = Date.now();
  const last = state.lastByModule.get(module);
  if (state.count >= MAX_VIEWS_PER_SESSION || (last && now - last < REPEAT_WINDOW_MS)) return;

  const firstOfSession = state.count === 0;
  state.count += 1;
  state.lastByModule.set(module, now);
  await Promise.all([
    repository.increment({ companyId, date, module, role, sessions: last ? 0 : 1 }),
    repository.increment({ companyId, date, module: TOTAL, role, sessions: firstOfSession ? 1 : 0 }),
  ]);
};

/** Resumen del rango (por defecto, los últimos 30 días). Los días sin visitas van en cero. */
const summary = async ({ from, to } = {}, actor) => {
  const end = to || toDateOnly();
  const start = from || addDays(end, -29);
  if (start > end) throw AppError.validation({ from: 'La fecha inicial debe ser anterior a la final' });
  if (addDays(start, MAX_RANGE_DAYS) <= end) throw AppError.validation({ from: 'El rango máximo es de un año' });

  const range = { companyId: actor.companyId, from: start, to: end };
  const [byDate, byModule, byRole, labels] = await Promise.all([
    repository.sumBy('date', range),
    repository.sumBy('module', range),
    repository.sumBy('role', range),
    repository.roleLabels(actor.companyId),
  ]);

  const perDay = new Map(byDate.map((r) => [r.key, r]));
  const daily = [];
  for (let date = start; date <= end; date = addDays(date, 1)) {
    const { views = 0, sessions = 0 } = perDay.get(date) || {};
    daily.push({ date, views, sessions });
  }
  const sum = (field) => byRole.reduce((acc, r) => acc + r[field], 0);
  return {
    from: start,
    to: end,
    totals: { views: sum('views'), sessions: sum('sessions') },
    daily,
    modules: byModule.map(({ key, views, sessions }) => ({ module: key, views, sessions })),
    roles: byRole.map(({ key, views, sessions }) => ({ role: key, label: key === VISITOR ? 'Visitante' : labels[key] || key, views, sessions })),
  };
};

module.exports = { recordView, summary, MODULES };
