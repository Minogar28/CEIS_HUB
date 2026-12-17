const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const audit = require('../../Shared/audit');
const repository = require('../../Repositories/SiteSetting');

const FOOTER_KEY = 'footer';

/** Contenido de fábrica del pie de página: el que tenía el sitio antes de ser editable. */
const DEFAULT_FOOTER = Object.freeze({
  description:
    'Plataforma oficial del Consejo Estudiantil de Ingeniería de Sistemas de la Universidad de Cartagena. Uniendo la comunidad académica, proyectos, eventos y recursos de estudio.',
  addressLines: ['Campus Piedra de Bolívar', 'Facultad de Ingeniería · Universidad de Cartagena'],
  contactEmail: '',
  columns: [
    {
      title: 'Navegación',
      links: [
        { label: 'Noticias y comunicados', url: '/noticias' },
        { label: 'Calendario de eventos', url: '/eventos' },
        { label: 'Semilleros de investigación', url: '/semilleros' },
        { label: 'Pensum interactivo', url: '/pensum' },
        { label: 'Sobre la Mesa Directiva', url: '/ceis' },
      ],
    },
    {
      title: 'Enlaces UdeC',
      links: [
        { label: 'Portal Universidad', url: 'https://www.unicartagena.edu.co' },
        { label: 'Plataforma SIA', url: 'https://sia.unicartagena.edu.co' },
        { label: 'Campus Virtual', url: 'https://aulavirtual.unicartagena.edu.co' },
      ],
    },
  ],
  copyright: '© {year} CEIS — Consejo Estudiantil de Ingeniería de Sistemas | Universidad de Cartagena',
});

/** Público. Si nunca se editó, devuelve el contenido de fábrica. */
const getFooter = async () => {
  const row = await repository.findByKey(FOOTER_KEY, config.companyId);
  return { ...DEFAULT_FOOTER, ...(row ? row.value : {}) };
};

const updateFooter = async (value, actor) =>
  sequelize.transaction(async (transaction) => {
    const row = await repository.findByKey(FOOTER_KEY, actor.companyId, { transaction, lock: transaction.LOCK.UPDATE });
    if (row) await repository.update(row, { value, updatedBy: actor.id }, { transaction });
    else await repository.create({ key: FOOTER_KEY, value, companyId: actor.companyId, createdBy: actor.id }, { transaction });
    await audit.log({ actor, action: 'settings.update_footer', entity: 'site_settings', entityId: row ? row.id : null, transaction });
    return { ...DEFAULT_FOOTER, ...value };
  });

module.exports = { getFooter, updateFooter, DEFAULT_FOOTER };
