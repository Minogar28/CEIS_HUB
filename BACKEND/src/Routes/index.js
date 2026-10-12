const express = require("express");
const router = express.Router();


module.exports = () => {
  const indexRouter = express.Router();

  indexRouter.get("/health", (req, res) => {
    res.send("API is running...");
  });

  //IMPORTAR LOS CONTROLADORES
  const authController = require("../Controllers/Auth");
  const usuarioController = require("../Controllers/Usuario");
  const rolController = require("../Controllers/Rol");
  const permisoController = require("../Controllers/Permiso");
  const moduloController = require("../Controllers/Modulo");
  const usuarioRolController = require("../Controllers/UsuarioRol");
  const rolPermisoController = require("../Controllers/RolPermiso");
  const rolModuloController = require("../Controllers/RolModulo");

  //DEFINIR RUTAS
  // Auth
  router.post("/auth/login", authController.login);
  router.post("/auth/register", authController.register);

  // Usuarios
  router.get("/usuarios", usuarioController.findAll);
  router.get("/usuarios/:id", usuarioController.findById);
  router.post("/usuarios", usuarioController.create);
  router.put("/usuarios/:id", usuarioController.update);
  router.delete("/usuarios/:id", usuarioController.remove);

  // Roles
  router.get("/roles", rolController.findAll);
  router.get("/roles/:id", rolController.findById);
  router.post("/roles", rolController.create);
  router.put("/roles/:id", rolController.update);
  router.delete("/roles/:id", rolController.remove);

  // Permisos
  router.get("/permisos", permisoController.findAll);
  router.get("/permisos/:id", permisoController.findById);
  router.post("/permisos", permisoController.create);
  router.put("/permisos/:id", permisoController.update);
  router.delete("/permisos/:id", permisoController.remove);

  // Módulos
  router.get("/modulos", moduloController.findAll);
  router.get("/modulos/:id", moduloController.findById);
  router.post("/modulos", moduloController.create);
  router.put("/modulos/:id", moduloController.update);
  router.delete("/modulos/:id", moduloController.remove);

  // Usuario - Rol
  router.get("/usuario-rol", usuarioRolController.findAll);
  router.get("/usuario-rol/:id", usuarioRolController.findById);
  router.post("/usuario-rol", usuarioRolController.create);
  router.put("/usuario-rol/:id", usuarioRolController.update);
  router.delete("/usuario-rol/:id", usuarioRolController.remove);

  // Rol - Permiso
  router.get("/rol-permiso", rolPermisoController.findAll);
  router.get("/rol-permiso/:id", rolPermisoController.findById);
  router.post("/rol-permiso", rolPermisoController.create);
  router.put("/rol-permiso/:id", rolPermisoController.update);
  router.delete("/rol-permiso/:id", rolPermisoController.remove);

  // Rol - Módulo
  router.get("/rol-modulo", rolModuloController.findAll);
  router.get("/rol-modulo/:id", rolModuloController.findById);
  router.post("/rol-modulo", rolModuloController.create);
  router.put("/rol-modulo/:id", rolModuloController.update);
  router.delete("/rol-modulo/:id", rolModuloController.remove);

  //RUTAS GENERALES
  indexRouter.use("/", router);



  return indexRouter;
};
