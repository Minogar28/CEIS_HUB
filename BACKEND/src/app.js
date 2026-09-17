const express = require("express");
const cors = require("cors");
const routes = require("./Routes")();
const app = express();

// Swagger UI (generar con: npm run swagger)
try {
  const swaggerUi = require("swagger-ui-express");
  const swaggerDocument = require("../swagger-output.json");
  app.use("/swagger", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} catch (e) {
  console.log("Swagger no disponible, ejecuta: npm run swagger");
}

// CORS middleware - permitir peticiones del frontend
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware - ver todas las peticiones
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url} - Origin: ${req.headers.origin}`);
  next();
});

// Load api routes
app.use("/api", routes);

//Handling errors
app.use(async (error, req, res, next) => {
  console.error(`${req.method} ${req.url} ${error.message} ${error.stack}`);

  try {
    await console.error(
      `Error:\n*${req.method} ${req.url} \n*Stack Traze: * ${error.message} ${error.stack}`,
    );
  } catch (error) {
    console.error(error);
  }
  try {
    return res.status(500).send({ errors: [{ message: error.message }] });
  } catch (error) {
    return next(error);
  }
});

module.exports = app;
