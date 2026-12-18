const { Op, literal } = require('sequelize');
const { Document, User } = require('../../Models');

const WITH_OWNER = { model: User, as: 'owner', attributes: ['id', 'firstName', 'lastName', 'username'], paranoid: false };

const findById = (id, companyId, options = {}) =>
  Document.findOne({ where: { id, companyId }, include: [WITH_OWNER], ...options });

const findByIdUnscoped = (id) => Document.findByPk(id);

/** Carpetas primero, luego archivos; cada grupo alfabético. */
const listChildren = (parentId, companyId) =>
  Document.findAll({
    where: { companyId, parentId: parentId || null },
    include: [WITH_OWNER],
    order: [[literal(`CASE WHEN "Document"."tipo" = 'folder' THEN 0 ELSE 1 END`), 'ASC'], [literal('lower("Document"."nombre")'), 'ASC']],
  });

const listPublic = (companyId) =>
  Document.findAll({ where: { companyId, kind: 'file', isPublic: true }, order: [['category', 'ASC'], ['name', 'ASC']] });

const search = (term, companyId, limit = 50) =>
  Document.findAll({
    where: {
      companyId,
      [Op.and]: [literal(`unaccent("Document"."nombre") ILIKE unaccent(${Document.sequelize.escape(`%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`)})`)],
    },
    include: [WITH_OWNER],
    order: [['name', 'ASC']],
    limit,
  });

const findFolderByName = (name, parentId, companyId, options = {}) =>
  Document.findOne({
    where: {
      companyId,
      kind: 'folder',
      parentId: parentId || null,
      [Op.and]: [literal(`lower("Document"."nombre") = ${Document.sequelize.escape(name.toLowerCase())}`)],
    },
    ...options,
  });

/** Cadena de ancestros (de la raíz hacia el nodo), con CTE recursiva. */
const findAncestors = async (id) => {
  const [rows] = await Document.sequelize.query(
    `WITH RECURSIVE chain AS (
       SELECT id, nombre, carpeta_padre_id, 0 AS depth FROM documental.documentos WHERE id = :id
       UNION ALL
       SELECT d.id, d.nombre, d.carpeta_padre_id, c.depth + 1
         FROM documental.documentos d JOIN chain c ON d.id = c.carpeta_padre_id
     )
     SELECT id, nombre AS name FROM chain ORDER BY depth DESC`,
    { replacements: { id } }
  );
  return rows;
};

/** El nodo y todos sus descendientes. */
const findSubtree = async (id) => {
  const [rows] = await Document.sequelize.query(
    `WITH RECURSIVE tree AS (
       SELECT id, id_externo, tipo FROM documental.documentos WHERE id = :id
       UNION ALL
       SELECT d.id, d.id_externo, d.tipo FROM documental.documentos d JOIN tree t ON d.carpeta_padre_id = t.id
     )
     SELECT id, id_externo AS "externalId", tipo AS kind FROM tree`,
    { replacements: { id } }
  );
  return rows;
};

const create = (data, options) => Document.create(data, options);
const update = (doc, data, options) => doc.update(data, options);
const destroy = (doc, options) => doc.destroy(options);
const count = (where) => Document.count({ where });

module.exports = { findById, findByIdUnscoped, listChildren, listPublic, search, findFolderByName, findAncestors, findSubtree, create, update, destroy, count };
