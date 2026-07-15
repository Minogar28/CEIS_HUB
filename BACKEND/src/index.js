const config = require("./Config");
const NODE_ENV = config.env;
const PORT = config.server.port;


const postgres = require("./database/postgres");


postgres
  .connect()
  .then((res) => {
    if (res) {
      //Express Server
      const app = require("./app");
      app.listen(PORT, "0.0.0.0", () => {
        console.log(
          `Listening on port ${PORT} running ${NODE_ENV} environment`,
        );

        if (postgres.isConnected()) {
          console.log(
            `Postgres isConnected:${postgres.isConnected()} on ${NODE_ENV} environment`,
          );
        }

        console.log(` API Base URL: http://localhost:${PORT}/api/`);
      });
    }
  })
  .catch((err) => {
    console.log(" Error de conexión a la base de datos:", err);
    process.exit(1);
  });
