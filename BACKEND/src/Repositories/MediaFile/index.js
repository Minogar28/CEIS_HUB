const { QueryTypes } = require('sequelize');
const { MediaFile, News, Event, Seedbed } = require('../../Models');
const sequelize = require('../../Database/postgres/sequelize');

const ENTITY_MODELS = { news: News, events: Event, seedbeds: Seedbed };

const findByPublicId = (publicId, options = {}) => MediaFile.findOne({ where: { publicId }, ...options });
const findImages = (publicIds, options = {}) => MediaFile.findAll({ where: { publicId: publicIds, usage: 'imagen' }, ...options });

const listAttachments = (entity, entityId, companyId) =>
  MediaFile.findAll({
    where: { usage: 'adjunto', entity, entityId, companyId },
    order: [['createdAt', 'ASC'], ['id', 'ASC']],
  });

const findAttachments = (entity, entityId, options = {}) =>
  MediaFile.findAll({ where: { usage: 'adjunto', entity, entityId }, ...options });

const countAttachments = (entity, entityId, options = {}) =>
  MediaFile.count({ where: { usage: 'adjunto', entity, entityId }, ...options });

/** ¿Existe el registro dueño del adjunto en la empresa? */
const entityExists = async (entity, entityId, companyId, options = {}) =>
  Boolean(await ENTITY_MODELS[entity].findOne({ where: { id: entityId, companyId }, attributes: ['id'], ...options }));

const create = (data, options = {}) => MediaFile.create(data, options);

/**
 * De las URLs dadas (`/api/files/<uuid>`), las que todavía usa algún registro:
 * noticias (portada, avatar del autor o dentro del contenido), eventos (imagen o
 * ponente), semilleros, Junta (integrantes y fotos de grupo), representantes,
 * usuarios no eliminados y la configuración del sitio (JSON).
 */
const referencedUrls = async (urls, options = {}) => {
  if (!urls.length) return new Set();
  const rows = await sequelize.query(
    `SELECT u FROM unnest(ARRAY[:urls]::text[]) AS u
      WHERE EXISTS (SELECT 1 FROM contenido.noticias n WHERE n.imagen_url = u OR n.autor_avatar_url = u OR strpos(n.contenido, u) > 0)
         OR EXISTS (SELECT 1 FROM contenido.eventos e WHERE e.imagen_url = u OR strpos(COALESCE(e.ponente::text, ''), u) > 0)
         OR EXISTS (SELECT 1 FROM semilleros.semilleros s WHERE s.logo_url = u)
         OR EXISTS (SELECT 1 FROM institucional.integrantes_mesa m WHERE m.avatar_url = u)
         OR EXISTS (SELECT 1 FROM institucional.periodos_mesa p WHERE u = ANY(p.fotos_grupo))
         OR EXISTS (SELECT 1 FROM institucional.representantes_semestre r WHERE r.foto_url = u)
         OR EXISTS (SELECT 1 FROM seguridad.usuarios us WHERE us.avatar_url = u AND us.fecha_eliminacion IS NULL)
         OR EXISTS (SELECT 1 FROM institucional.configuracion_sitio c WHERE strpos(c.valor::text, u) > 0)`,
    { replacements: { urls }, type: QueryTypes.SELECT, ...options }
  );
  return new Set(rows.map((r) => r.u));
};

const destroyMany = (ids, options = {}) => (ids.length ? MediaFile.destroy({ where: { id: ids }, ...options }) : 0);

module.exports = { findByPublicId, findImages, listAttachments, findAttachments, countAttachments, entityExists, create, destroyMany, referencedUrls };
