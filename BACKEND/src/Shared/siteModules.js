/**
 * Estructura del contenido editable de las páginas públicas: qué páginas hay y qué secciones tiene
 * cada una. El contenido en sí vive solo en la BD (institucional.configuracion_sitio); el seeder
 * 20261218000008-contenido-sitio lo carga la primera vez.
 */
const SECTION_KEYS = Object.freeze({
  home: ['hero', 'events', 'news', 'contact'],
  news: ['header', 'featured'],
  events: ['header'],
  calendar: ['header'],
  seedbeds: ['header'],
  curriculum: ['header'],
  studyguide: ['header'],
  about: ['hero', 'pillars', 'history', 'board', 'representatives', 'directorates', 'committees', 'documents', 'contact'],
});

const MODULES = Object.keys(SECTION_KEYS);
const ICONS = ['shield', 'code', 'users', 'book', 'calendar', 'heart', 'star', 'megaphone', 'graduation', 'lightbulb', 'mail', 'pin', 'phone', 'link'];

const EMPTY_ITEM = { title: '', description: '', url: '', image: '', icon: '', badge: '', points: [] };
const EMPTY_SECTION = { visible: true, eyebrow: '', title: '', highlight: '', subtitle: '', body: '', items: [] };
const EMPTY_FOOTER = Object.freeze({ description: '', addressLines: [], contactEmail: '', whatsappUrl: '', columns: [], copyright: '' });

const fillSection = (section) => ({
  ...EMPTY_SECTION,
  ...section,
  items: (section.items || []).map((item) => ({ ...EMPTY_ITEM, ...item })),
});

const sectionKeys = (module) => SECTION_KEYS[module];

/**
 * Lo guardado manda en contenido y orden. Las secciones retiradas se ignoran; las que falten
 * salen vacías y ocultas, para que se puedan llenar desde Configuración sin inventar texto.
 */
const mergeSections = (module, stored = []) => {
  const known = sectionKeys(module);
  const kept = stored.filter((s) => known.includes(s.key)).map(fillSection);
  const present = new Set(kept.map((s) => s.key));
  return [...kept, ...known.filter((key) => !present.has(key)).map((key) => fillSection({ key, visible: false }))];
};

const fillFooter = (stored) => ({ ...EMPTY_FOOTER, ...(stored || {}) });

module.exports = { MODULES, ICONS, SECTION_KEYS, sectionKeys, mergeSections, fillFooter };
