# Integración con Google Drive, Docs y Forms

Con esta integración CEIS HUB:

- crea **Documentos, Hojas de cálculo y Presentaciones de Google** dentro de las carpetas de *tu* Google Drive (Gestión documental → «Documento de Google»);
- arma **formularios** en el panel (Contenido → Formularios), los **publica en Google Forms**, los cierra o reabre y cuenta las respuestas;
- muestra en el inicio del sitio los formularios abiertos que marques como «Mostrarlo en el sitio».

Todo pasa por el backend. El navegador nunca recibe credenciales de Google, y el token de la cuenta se guarda **cifrado** en la base de datos.

> Esto es distinto del almacenamiento de archivos con *cuenta de servicio* (`STORAGE_DRIVER=drive`), que sigue igual. La cuenta de servicio guarda los archivos subidos. La conexión OAuth de esta guía actúa en nombre de una cuenta de Google real, con su cuota y sus carpetas.

---

## Resumen

| Paso | Dónde | Quién |
|---|---|---|
| 1. Crear el proyecto y activar las APIs | Google Cloud Console | Dueño de la cuenta de Google |
| 2. Pantalla de consentimiento | Google Cloud Console | Dueño de la cuenta |
| 3. Crear el cliente OAuth | Google Cloud Console | Dueño de la cuenta |
| 4. Clave de cifrado y variables | `BACKEND/.env` | Quien despliega el backend |
| 5. Migrar la base de datos | Terminal | Quien despliega |
| 6. Conectar la cuenta y elegir las carpetas | CEIS HUB → Configuración | Superadministrador |
| 7. Crear documentos y formularios | CEIS HUB | Roles con permiso |

---

## 1. Proyecto y APIs en Google Cloud

1. Entra a <https://console.cloud.google.com/> con la cuenta dueña de las carpetas (o con una cuenta de la organización `unicartagena.edu.co`).
2. Crea un proyecto, por ejemplo **CEIS HUB**.
3. En **APIs y servicios → Biblioteca**, activa:
   - **Google Drive API**
   - **Google Forms API**
   - (opcional) **Google Docs API**. No hace falta para crear documentos, porque Drive los crea y convierte el texto inicial.

## 2. Pantalla de consentimiento (Google Auth Platform)

1. **APIs y servicios → Pantalla de consentimiento de OAuth** (en la consola nueva: *Google Auth Platform → Branding / Audience / Data access*).
2. **Tipo de usuario**:
   - **Interno**: solo si el proyecto pertenece a un Google Workspace (p. ej. el de la universidad). Es la mejor opción, porque no necesita verificación de Google.
   - **Externo**: con una cuenta Gmail personal. Déjalo en modo **Prueba** y agrega tu correo en **Usuarios de prueba**. En modo prueba el permiso vence cada 7 días y hay que volver a pulsar «Conectar con Google». Para quitar ese límite hay que publicar la app y pasar la verificación de Google, porque el permiso `drive` es *restringido*.
3. Nombre de la app: **CEIS HUB**. Correo de asistencia: el del consejo. Dominio autorizado: el dominio público del sitio.
4. En **Data access / Permisos**, agrega:
   - `openid`, `.../auth/userinfo.email`
   - `https://www.googleapis.com/auth/drive`: leer tus carpetas y crear archivos dentro de ellas.
   - `https://www.googleapis.com/auth/forms.body`: crear y editar formularios.
   - `https://www.googleapis.com/auth/forms.responses.readonly`: contar las respuestas.

> **¿Por qué `drive` y no `drive.file`?** `drive.file` solo ve los archivos que la propia app creó, así que no podría listar tus carpetas existentes ni guardar documentos en ellas. Si prefieres el permiso mínimo, crea una carpeta nueva *desde CEIS HUB* y trabaja solo ahí. Eso requiere cambiar `SCOPES` en `BACKEND/src/Integrations/google/index.js`.

## 3. Cliente OAuth

1. **APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth**.
2. Tipo: **Aplicación web**.
3. **URI de redireccionamiento autorizados**: la URL exacta que muestra CEIS HUB en *Configuración → Google → URI de redirección*. Por defecto es:
   - Desarrollo: `http://localhost:5173/api/integrations/google/callback`
   - Producción: `https://<tu-dominio>/api/integrations/google/callback`

   Tiene que coincidir carácter por carácter, incluidos `http`/`https`, el puerto y sin `/` al final.
4. Guarda el **ID de cliente** (`…apps.googleusercontent.com`) y el **secreto** (`GOCSPX-…`).

## 4. Variables del backend

En `BACKEND/.env` (ver `.env.example`):

```env
# Clave de 32 bytes que cifra el token de Google y el secreto guardado desde el panel
INTEGRATIONS_ENCRYPTION_KEY=<salida del comando de abajo>

# Opcional: si los pones aquí, tienen prioridad sobre los que se escriban en el panel
GOOGLE_OAUTH_CLIENT_ID=1234-abc.apps.googleusercontent.com
GOOGLE_OAUTH_CLIENT_SECRET=GOCSPX-...

# Opcional: por defecto APP_URL + /api/integrations/google/callback
GOOGLE_OAUTH_REDIRECT_URI=
```

Genera la clave **una sola vez** y guárdala en el gestor de secretos del servidor:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

> Si cambias o pierdes `INTEGRATIONS_ENCRYPTION_KEY`, el token guardado ya no se puede descifrar. Basta con volver a pulsar «Conectar con Google».

Comprueba también que `APP_URL` sea la URL pública del frontend: allí vuelve Google al terminar.

**¿El cliente en el `.env` o en el panel?** Lo más seguro es el `.env` (o el gestor de secretos del hosting), porque el secreto nunca toca la base de datos. Si no tienes acceso al servidor, escríbelos en *Configuración → Google*: se guardan cifrados con la clave del paso anterior y el panel nunca vuelve a mostrar el secreto.

## 5. Base de datos

Desde `BACKEND/`:

```bash
npm run db:migrate   # crea institucional.integracion_google y contenido.formularios
npm run db:seed      # permisos forms.* para Superadmin y Administrador CEIS
```

Reinicia el backend después.

## 6. Conectar la cuenta y elegir las carpetas

En **Panel → Configuración → Google Drive, Docs y Forms** (permiso `settings.update`, en la práctica el superadministrador):

1. **Cliente OAuth**: si no lo pusiste en el `.env`, escribe el id y el secreto y pulsa **Guardar configuración**.
2. Pulsa **Conectar con Google**, elige la cuenta y acepta los permisos. Volverás a Configuración con el aviso «Cuenta de Google conectada».
3. **Carpeta raíz**: abre la carpeta en Google Drive y copia el id de la URL (`https://drive.google.com/drive/folders/<ID>`). Pégalo y guarda.
4. Pulsa **Sincronizar carpetas**. CEIS HUB lee hasta 3 niveles de subcarpetas (máximo 300) bajo la raíz y las ofrece en los selectores.
5. Elige la carpeta por defecto para **Documentos nuevos** y la de **Formularios**, y guarda.

Vuelve a pulsar **Sincronizar carpetas** cada vez que crees o renombres carpetas en Drive.

**Desconectar** revoca el permiso en Google y borra el token. Los archivos y formularios ya creados siguen en tu Drive.

## 7. Uso

### Documentos de Google

*Gestión documental → Documento de Google* (permiso `documents.upload`):

- Elige el tipo: Documento, Hoja de cálculo o Presentación.
- Elige la carpeta. Solo aparecen las sincronizadas: el backend rechaza cualquier otra.
- El **texto inicial** (solo Documentos) se convierte en párrafos. Una línea en blanco separa los párrafos.
- Al terminar aparece el enlace «Abrir en Google».

### Formularios

*Contenido → Formularios*:

| Permiso | Qué permite |
|---|---|
| `forms.read` | Ver la lista y actualizar el conteo de respuestas |
| `forms.create` / `forms.update` | Armar y editar formularios (borradores) |
| `forms.publish` | Publicar en Google Forms, cerrar y reabrir |
| `forms.delete` | Quitar del panel (el formulario y sus respuestas siguen en Google) |

Tipos de pregunta: respuesta corta, párrafo, opción única, casillas, lista desplegable, escala lineal (1 a 3–10) y fecha. Cada una puede ser obligatoria.

Ciclo de vida:

1. **Borrador**: solo existe en CEIS HUB.
2. **Guardar y publicar**: crea el Google Form en la carpeta de formularios, le pone las preguntas y lo deja **publicado y aceptando respuestas**. El enlace para responder se copia con el botón de copiar.
3. Si editas un formulario publicado, aparece **«Cambios sin publicar»**. Lo publicado en Google no cambia hasta que vuelvas a publicar. Al republicar se reemplazan las preguntas y las respuestas ya recibidas se conservan.
4. **Cerrar** deja de aceptar respuestas y **Reabrir** vuelve a aceptarlas.
5. Con **Mostrarlo en el sitio**, mientras esté abierto aparece en el inicio, en «Formularios abiertos».

Las respuestas se leen en Google Forms («Abrir en Google Forms» → pestaña Respuestas, o vinculándolas a una Hoja de cálculo). El panel solo guarda el número.

---

## Buenas prácticas aplicadas

- **Mínimo privilegio por rol**: configurar la cuenta exige `settings.update`; crear documentos, `documents.upload`; publicar, `forms.publish`. Cada endpoint lo valida en el backend.
- **Secretos fuera del navegador y cifrados en reposo**: AES-256-GCM con la clave del `.env` (`Shared/secretBox.js`). La API de estado nunca devuelve el secreto ni el token.
- **OAuth con protección CSRF**: el `state` va firmado, vence en 10 minutos y está atado a una cookie `HttpOnly` del mismo navegador. Una redirección falsificada termina en `?google=estado-invalido` sin tocar nada.
- **Lista blanca de carpetas**: solo se escribe en la raíz, las carpetas por defecto o las sincronizadas, nunca en un id arbitrario enviado por el cliente.
- **Auditoría**: conectar, sincronizar, desconectar, crear archivos y publicar o cerrar formularios quedan en *Sistema → Auditoría*.
- **Límites de uso**: las llamadas que van a Google pasan por el limitador de subidas, para no agotar la cuota de la API.
- **Errores traducidos**: si Google revoca el acceso, el panel lo dice («Vuelve a conectar la cuenta») sin exponer el detalle interno. El detalle va al log del servidor.
- **Sin acoplamiento**: solo `src/Integrations/google/index.js` habla con las APIs de Google, y las pruebas lo sustituyen por un doble (`tests/integration/google-forms.test.js`).

## Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| Google muestra `redirect_uri_mismatch` | La URI registrada no es idéntica a la que muestra Configuración. Cópiala de nuevo. |
| Vuelves con «La solicitud venció…» | Pasaron más de 10 minutos, o empezaste en otra pestaña o navegador. Pulsa «Conectar» otra vez. |
| «Google no entregó acceso sin conexión» | La cuenta ya había autorizado la app. Quita CEIS HUB en <https://myaccount.google.com/permissions> y vuelve a conectar. |
| «Google revocó el acceso» tras unos días | App externa en modo Prueba (vence a los 7 días) o cambio de contraseña. Reconecta, o usa un proyecto *Interno* de Workspace. |
| «La cuenta de Google no tiene permiso…» | La cuenta conectada no puede editar esa carpeta, o falta activar la Forms API o la Drive API. |
| El botón «Conectar» está desactivado | Falta el cliente OAuth o `INTEGRATIONS_ENCRYPTION_KEY`. |
| Las carpetas no aparecen | Pulsa «Sincronizar carpetas». Revisa que la raíz sea una carpeta y no un archivo, y que esté dentro del límite de 3 niveles y 300 carpetas. |

## API (resumen)

| Método | Ruta | Permiso |
|---|---|---|
| GET / PUT / DELETE | `/api/integrations/google` | `settings.update` |
| POST | `/api/integrations/google/connect` → `{ url }` | `settings.update` |
| GET | `/api/integrations/google/callback` | El navegador al volver de Google |
| POST | `/api/integrations/google/sync` | `settings.update` |
| GET | `/api/integrations/google/folders` | `documents.upload` o `forms.publish` |
| GET | `/api/integrations/google/files?folderId=` | `documents.read` |
| POST | `/api/integrations/google/documents` | `documents.upload` |
| GET | `/api/forms/public` | Público |
| GET / POST | `/api/forms` | `forms.read` / `forms.create` |
| GET / PATCH / DELETE | `/api/forms/:id` | `forms.read` / `forms.update` / `forms.delete` |
| POST | `/api/forms/:id/publish`, `/close`, `/reopen` | `forms.publish` |
| POST | `/api/forms/:id/responses/sync` | `forms.read` |

Contrato completo: [`API_CONTRACT.md`](API_CONTRACT.md).
