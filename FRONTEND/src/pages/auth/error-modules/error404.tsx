import { Link } from "react-router"
import ImageWithBasePath from "../../../core/imageWithBasePath"
import { all_routes } from "../../../routes/all_routes"

const Error404 = () => {
  return (
    <>
      {/* Inicio del Contenido */}
      <div className="container-fuild">

        <div className="w-100 overflow-hidden position-relative flex-wrap d-block vh-100 z-1">

          <div className="row justify-content-center align-items-center vh-100 overflow-auto flex-wrap ">
            <div className="col-lg-6">

              <div className="d-flex flex-column align-items-center justify-content-center">
                {/* <div className=" mx-auto mb-5 text-center">
                  <ImageWithBasePath src="assets/img/IACCWallpaper.png" className="img-fluid" alt="Logo" />
                </div> */}
                <h4 className="mb-2 fw-bold">¡Ups, algo salió mal!</h4>

                <div className="error-images mb-1">
                  <ImageWithBasePath
                    src="assets/img/auth/error-404.svg"
                    alt="imagen de error 404"
                    className="img-fluid"
                  />
                </div>
                <div className="text-center">
                  <p className="fs-4 fw-bold text-center">
                    Página no encontrada
                  </p>
                  <p className="text-center">
                    La página que buscas no existe
                    o ha sido movida.
                  </p>
                  <div className="d-flex justify-content-center pb-3">
                    <button
                      onClick={() => window.history.back()}
                      className="btn btn-primary d-flex align-items-center "
                    >
                      <i className="ti ti-chevron-left me-2" />
                      Volver atras

                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </>

  )
}

export default Error404