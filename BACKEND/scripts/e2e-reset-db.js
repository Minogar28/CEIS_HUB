/** Reutiliza el reseteo de la BD de Jest sobre la BD que indique TEST_DB_NAME. */
require('../tests/globalSetup')().catch((error) => {
  console.error(error); // eslint-disable-line no-console
  process.exit(1);
});
