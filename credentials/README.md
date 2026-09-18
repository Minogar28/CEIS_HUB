# credentials/

Esta carpeta guarda **secretos que nunca deben subirse al repositorio**: la
clave de la cuenta de servicio de Google (gestión documental) y cualquier
otro certificado o llave que necesite el backend en local.

Todo lo que no sea este `README.md` está ignorado por git (ver `.gitignore`
en la raíz del proyecto).

## Cuenta de servicio de Google Drive

1. Crear un proyecto en [Google Cloud Console](https://console.cloud.google.com/)
   y habilitar la **Google Drive API**.
2. Crear una cuenta de servicio (*IAM y administración → Cuentas de servicio*)
   y generar una clave en formato JSON.
3. Guardar el archivo descargado aquí como `google-service-account.json`.
4. Compartir la carpeta de Drive del CEIS con el correo de la cuenta de
   servicio (termina en `...@...iam.gserviceaccount.com`), con permiso de
   **Editor**.
5. Copiar el id de esa carpeta (de la URL `drive.google.com/drive/folders/<ID>`)
   a la variable `GOOGLE_DRIVE_ROOT_FOLDER_ID` del `.env` del backend.

Ver `BACKEND/.env.example` para el resto de variables y
`docs/API_CONTRACT.md` (sección 8) para el detalle de la integración.

## Convención

- Los archivos reales de credenciales (`*.json`, `*.pem`, `*.key`, `*.p12`)
  nunca se commitean.
- Si necesitas documentar una credencial nueva, añade aquí una entrada a este
  README explicando cómo obtenerla, no el archivo en sí.
