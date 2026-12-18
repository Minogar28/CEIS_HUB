# Despliegue

`docker-compose.yml` levanta cuatro servicios: `db` (PostgreSQL), `migrate` (migraciones y datos base, corre
una vez y termina), `api` y `web` (nginx con el sitio y el proxy de `/api`). Solo `web` publica un puerto, y solo
en la propia máquina.

> Docker no estaba disponible al escribir estos archivos. El job `docker` de
> `.github/workflows/ci.yml` los construye y arranca; conviene verlo en verde antes del primer despliegue.

## Primera vez

```bash
cp .env.docker.example .env      # completar APP_URL, DB_PASSWORD, JWT_SECRET y SEED_ADMIN_*
docker compose up -d --build
docker compose ps                # web, api y db en marcha; migrate terminado con código 0
```

Delante de `web` hace falta un proxy que ponga el **HTTPS** (Caddy, nginx del servidor, balanceador…). Con Caddy:

```
ceis.ejemplo.edu.co {
  reverse_proxy 127.0.0.1:8080
}
```

- Sin HTTPS no se puede iniciar sesión fuera de `localhost`: las cookies de sesión son `Secure`.
- `APP_URL` debe ser la URL exacta del sitio; la API rechaza escrituras que lleguen de otro origen.
- `TRUST_PROXY_HOPS` es el número de proxies delante de la API: 2 con el esquema anterior, 1 si se entra
  directo a `web`. Si no coincide, el límite de peticiones cuenta a todos los visitantes como uno solo o se puede burlar.

## Actualizar

```bash
git pull
docker compose up -d --build
```

Hacer antes una copia de seguridad si la versión trae migraciones.

## Copias de seguridad

Hay que guardar dos cosas: la base de datos y el volumen `storage` (documentos e imágenes). Una sin la otra deja
enlaces rotos. Con `STORAGE_DRIVER=drive` los archivos están en Google Drive y basta la base.

```bash
# Copiar (programarlo a diario y llevar los archivos a otra máquina)
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB"' > ceis-$(date +%F).dump
docker compose exec -T api tar -C /app/storage -cf - . > ceis-archivos-$(date +%F).tar

# Restaurar: SOBRESCRIBE los datos actuales
docker compose stop api
docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists' < ceis-2026-12-17.dump
docker compose start api
docker compose exec -T api tar -C /app/storage -xf - < ceis-archivos-2026-12-17.tar
```

Probar la restauración de vez en cuando en otra máquina: una copia que nunca se restauró no es una garantía.

## Rotar secretos

| Secreto | Cómo | Efecto |
|---|---|---|
| `JWT_SECRET` | Cambiarlo en `.env` y `docker compose up -d` | Las sesiones abiertas se renuevan solas; caducan las vistas previas de documentos ya abiertas (duran 10 min) |
| `DB_PASSWORD` | `ALTER USER … PASSWORD '…'` en la base, luego `.env` y `docker compose up -d` | Cambiar solo `.env` no basta: PostgreSQL conserva la contraseña con la que se creó |
| Cuenta de servicio de Drive | Crear una clave nueva en Google Cloud, reemplazar el JSON, reiniciar `api` y borrar la clave vieja | Ninguno |
| `SMTP_PASSWORD` | `.env` y `docker compose up -d` | Ninguno |

**Si se sospecha un robo de sesiones**, rotar `JWT_SECRET` no alcanza, porque la renovación no depende de él.
Hay que cerrar todas las sesiones:

```bash
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "UPDATE seguridad.sesiones SET revocada_en = now() WHERE revocada_en IS NULL"'
```

## Seguridad en producción

- La CSP y las demás cabeceras del sitio están en `FRONTEND/nginx/security-headers.conf`. Las E2E corren con ellas,
  así que un recurso externo nuevo (una fuente, un script) hará fallar las pruebas hasta que se autorice ahí.
- HSTS obliga a usar HTTPS durante un año, también en los subdominios. Si algún subdominio no tiene HTTPS,
  quitar `includeSubDomains` antes de desplegar.
- `STORAGE_DRIVER=drive` necesita además montar el JSON de la cuenta de servicio en `api` y definir
  `GOOGLE_APPLICATION_CREDENTIALS` y `GOOGLE_DRIVE_ROOT_FOLDER_ID`; el compose usa almacenamiento local.
