# CEIS_HUB
Este proyecto tiene como propósito crear un aplicativo web robusto e intuitivo que permita dar información a toda la comunidad de estudiantes del programa de ingeniería de sistemas del programa de ingeniería de sistemas de la universidad de cartagena. Administrado por el Consejo Estudiantil de Ingeniería de Sistemas (CEIS)

## Inicio rápido

Requisitos: Node 22 y PostgreSQL.

```bash
# Backend (http://localhost:8090/api)
cd BACKEND
npm install
cp .env.example .env            # completar DB_* y JWT_SECRET
npm run db:setup
DEMO_USERS_PASSWORD=Demo1234 npm run db:seed:demo   # opcional
npm run dev

# Frontend (http://localhost:5173), en otra terminal
cd FRONTEND
npm install
npm run dev
```

Pruebas: `npm test` en `BACKEND/` (integración) y `npm test` / `npm run test:e2e` en `FRONTEND/`.

Documentación: [`BACKEND/README.md`](BACKEND/README.md), [`BACKEND/API_CONTRACT.md`](BACKEND/API_CONTRACT.md),
[`FRONTEND/README.md`](FRONTEND/README.md) y el plan en [`PLAN_DESARROLLO.md`](PLAN_DESARROLLO.md).
