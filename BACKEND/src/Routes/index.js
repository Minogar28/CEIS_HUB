const express = require("express");
const router = express.Router();


module.exports = () => {
  const indexRouter = express.Router();

  indexRouter.get("/", (req, res) => {
    res.send("API is running...");
  });

  //IMPORTAR LOS CONTROLADORES
  //  const requestsController = require("./controllers/requestsController");

  //DEFINIR RUTAS
  //  requestsRouter.get("/requests", requestsController.getRequests);
  //  requestsRouter.post("/requests", requestsController.createRequest);

  //IMPORTAR RUTAS DE MÓDULOS
 
  //RUTAS GENERALES
  indexRouter.use("/", router);



  return indexRouter;
};
