import { useNavigate } from "react-router";
import { all_routes } from "../../../routes/all_routes";
import ImageWithBasePath from "../../../core/imageWithBasePath";
import { useState } from "react";
import { login } from "../../../services/authService";
import React from "react";
import Swal from 'sweetalert2';
import { Eye, EyeOff } from "lucide-react";




const Login = () => {

  const navigate = useNavigate();

  const [usuario, setUsuario] = useState("");

  const [clave, setClave] = useState("");

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);





  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    setLoading(true);



    try {

      const response = await login({

        email: usuario,

        password: clave

      });



      if (response.token) {

        // Login exitoso

      //   Swal.fire({

      //     icon: 'success',

      //     title: '¡Bienvenido!',

      //     text: 'Inicio de sesión exitoso',

      //     timer: 1500,

      //     showConfirmButton: false,



      //   }
      // ).then(() => {

          navigate(all_routes.recordatoriosDashboard);

        // });

      } else {

        // Error de autenticación

        Swal.fire({

          icon: 'error',

          title: 'Error de autenticación',

          text: 'Usuario o contraseña incorrectos',

          confirmButtonText: 'Intentar nuevamente'

        });

      }

    } catch (error: any) {

      console.error("Error durante el login:", error);



      // Check for specific error types

      if (error?.response && error.response.status === 404) {

        Swal.fire({

          icon: 'error',

          title: 'Usuario no encontrado',

          text: 'El usuario ingresado no existe o la contraseña es incorrecta.',

          confirmButtonText: 'Intentar nuevamente'

        });

      } else {

        Swal.fire({

          icon: 'error',

          title: 'Error de conexión',

          text: 'Error al conectar con el servidor. Intente nuevamente.',

          confirmButtonText: 'Aceptar'

        });

      }

    } finally {

      setLoading(false);

    }

  };



  return (

    <>

      {/* Modern Professional Login */}

      <div
        className="min-vh-100 d-flex align-items-center justify-content-center position-relative"
        style={{
          background: "linear-gradient(135deg, #32c5afff 0%, #1c8793ff 100%)",
          overflow: "hidden",
          minHeight: "100vh",
          padding: "20px 0",
        }}
      >
        {/* Background Pattern */}
        <div
          className="position-absolute w-100 h-100"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: "60px 60px",
          }}
        />

        <div className="container position-relative">
          <div className="row justify-content-center">
            <div className="col-lg-4 col-md-6 col-11">

              {/* Glass Card */}
              <div
                className="card border-0"
                style={{
                  background: "rgba(255, 255, 255, 0.92)",
                  backdropFilter: "blur(25px)",
                  borderRadius: "42px",
                  border: "1px solid rgba(255,255,255,0.3)",
                  overflow: "hidden",
                  margin: "10px 0",
                  position: "relative",
                  transform: "perspective(1000px) rotateX(2deg)",
                  transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "perspective(1000px) rotateX(0deg) translateY(-5px) scale(1.02)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "perspective(1000px) rotateX(2deg)";
                }}
              >
                <div className="card-body p-3 p-md-5">

                  {/* Logo */}
                  <div className="text-center mb-3">
                    <ImageWithBasePath
                      height={180}
                      width={180}
                      src="assets/img/IACC.png"
                      alt="Logo"
                      style={{
                        transition: "all .4s ease",
                        filter: "drop-shadow(0 15px 30px rgba(0,0,0,0.15))",
                        maxWidth: "100%",
                        height: "auto",
                      }}
                    />
                  </div>

                  {/* Welcome */}
                  <div className="text-center mb-3">
                    <h5 className="fw-bold mb-1" style={{ fontSize: "1.1rem" }}>Bienvenido</h5>
                    <p className="text-muted small mb-0" style={{ fontSize: "0.8rem" }}>
                      Ingresa tus credenciales para acceder al sistema
                    </p>

                    <div
                      className="mx-auto mt-3"
                      style={{
                        height: "3px",
                        width: "60px",
                        background:
                          "linear-gradient(135deg, #4677eaff 0%, #2727aaff 100%)",
                        borderRadius: "10px",
                      }}
                    />
                  </div>

                  <form onSubmit={handleSubmit}>

                    {/* Usuario */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold small text-dark mb-2" style={{ fontSize: "0.85rem" }}>
                        Usuario
                      </label>

                      <input
                        type="text"
                        value={usuario}
                        onChange={(e) => setUsuario(e.target.value)}
                        className="form-control border-0"
                        placeholder="Ingrese su usuario"
                        required
                        style={{
                          backgroundColor: "#f1f5f9",
                          borderRadius: "14px",
                          padding: "12px 16px",
                          fontSize: "14px",
                          transition: "all .3s ease",
                        }}
                        onFocus={(e) => {
                          e.target.style.backgroundColor = "#ffffff";
                          e.target.style.boxShadow =
                            "0 0 0 4px rgba(70,119,234,0.15)";
                          e.target.style.transform = "translateY(-2px)";
                        }}
                        onBlur={(e) => {
                          e.target.style.backgroundColor = "#f1f5f9";
                          e.target.style.boxShadow = "none";
                          e.target.style.transform = "translateY(0)";
                        }}
                      />
                    </div>

                    {/* Password */}
                    <div className="mb-3 position-relative">
                      <label className="form-label fw-semibold small text-dark mb-2" style={{ fontSize: "0.85rem" }}>
                        Contraseña
                      </label>

                      <div className="position-relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={clave}
                          onChange={(e) => setClave(e.target.value)}
                          className="form-control border-0"
                          placeholder="Ingrese su contraseña"
                          required
                          style={{
                            backgroundColor: "#f1f5f9",
                            borderRadius: "14px",
                            padding: "12px 45px 12px 16px",
                            fontSize: "14px",
                            transition: "all .3s ease",
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="btn btn-link p-0 m-0 position-absolute d-flex align-items-center justify-content-center"
                          style={{
                            right: "12px",
                            top: "0",
                            bottom: "0",
                            width: "36px",
                            height: "36px",
                            margin: "auto 0",
                            color: "#6c757d",
                            backgroundColor: "transparent",
                            border: "none",
                            cursor: "pointer",
                          }}
                        >
                          {showPassword ? (
                            <EyeOff size={20} />
                          ) : (
                            <Eye size={20} />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn w-100 fw-semibold border-0"
                      style={{
                        background:
                          "linear-gradient(135deg, #4677eaff 0%, #2727aaff 100%)",
                        borderRadius: "40px",
                        padding: "12px",
                        fontSize: "14px",
                        color: "white",
                        transition: "all .3s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-3px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                      }}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Procesando...
                        </>
                      ) : (
                        <>
                          <i className="ti ti-login me-2"></i>
                          Iniciar Sesión
                        </>
                      )}
                    </button>

                    {/* Security */}
                    <div className="text-center mt-3">
                      <small className="text-muted d-flex align-items-center justify-content-center" style={{ fontSize: "0.75rem" }}>
                        <i className="ti ti-shield-check me-2 text-success"></i>
                        Conexión segura y cifrada
                      </small>
                    </div>

                  </form>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center mt-3">
                <p className="text-white-50 small mb-0" style={{ fontSize: "0.75rem" }}>
                  Copyright © 2025 Innovations Analytics. Todos los derechos reservados.
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>




      {/* CSS Animations */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }

          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }

          @media (max-width: 768px) {
            .min-vh-100 {
              min-height: 100vh !important;
              padding: 10px 0 !important;
            }
            
            .card-body {
              padding: 1.5rem 1rem !important;
            }
            
            .card {
              margin: 5px 0 !important;
            }
          }

          @media (max-width: 480px) {
            .min-vh-100 {
              padding: 5px 0 !important;
            }
            
            .card-body {
              padding: 1rem 0.75rem !important;
            }
          }
        `
      }} />

    </>

  );

};



export default Login;

