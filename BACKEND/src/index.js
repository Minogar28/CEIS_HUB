const fs = require("fs");
const path = require("path");
const config = require("./Config");
const NODE_ENV = config.env;
const BASE_PORT = Number(config.server.port) || 8090;
const MAX_PORT_ATTEMPTS = 10;
const postgres = require("./Database/postgres/sequelize");
// Inicializa modelos y sus asociaciones (belongsToMany de seguridad)
require("./Models");

// El frontend lee este archivo para apuntar su proxy al puerto real
const writePortFile = (port) => {
  try {
    fs.writeFileSync(path.join(__dirname, "..", ".backend-port"), String(port), "utf-8");
  } catch (err) {
    console.warn("No se pudo escribir .backend-port:", err.message);
  }
};

const startServer = (app, port, attemptsLeft) => {
  const server = app.listen(port, config.server.host, () => {
    writePortFile(port);
    if (port !== BASE_PORT) {
      console.log(` Puerto ${BASE_PORT} ocupado, usando ${port}`);
    }
    console.log(`Listening on port ${port} running ${NODE_ENV} environment`);

    if (postgres.isConnected()) {
      console.log(
        `Postgres isConnected:${postgres.isConnected()} on ${NODE_ENV} environment`,
      );
    }

    console.log(` API Base URL: http://localhost:${port}/api/`);
    console.log(` Swagger Docs: http://localhost:${port}/swagger`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE" && attemptsLeft > 0) {
      startServer(app, port + 1, attemptsLeft - 1);
      return;
    }
    console.error(
      attemptsLeft === 0
        ? `No hay puerto libre en ${BASE_PORT}-${port}`
        : `Error al iniciar el servidor: ${err.message}`,
    );
    process.exit(1);
  });
};

postgres
  .connect()
  .then((res) => {
    if (res) {
      //Express Server
      const app = require("./app");
      startServer(app, BASE_PORT, MAX_PORT_ATTEMPTS);
    }
  })
  .catch((err) => {
    console.log(" Error de conexión a la base de datos:", err);
    process.exit(1);
  });
