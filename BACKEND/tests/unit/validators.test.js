const boardMember = require('../../src/Validators/boardMember');
const seedbed = require('../../src/Validators/seedbed');
const { news, events } = require('../../src/Validators/content');
const curriculum = require('../../src/Validators/curriculum');

/** Con zod 4, `.partial()` aplica los valores por defecto: un PATCH vacío debe seguir siendo vacío. */
it.each([
  ['integrante', boardMember.update],
  ['periodo', boardMember.updatePeriod],
  ['representante', boardMember.updateRepresentative],
  ['semillero', seedbed.update],
  ['proyecto', seedbed.updateProject],
  ['noticia', news.update],
  ['evento', events.update],
  ['pensum', curriculum.update],
  ['asignatura', curriculum.updateSubject],
])('editar un %s no toca los campos que no se envían', (_name, schema) => {
  expect(schema.body.parse({})).toEqual({});
});
