# QFinance

SaaS de finanzas personales con arquitectura multi-tenant. Permite registrar ingresos y gastos, gestionar deudas, crear metas de ahorro y evaluar la viabilidad de compras futuras.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## Stack Tecnológico

| Capa | Tecnología |
|------|------------|
| Frontend | React 18 + Vite + TypeScript |
| UI | Radix UI + Tailwind CSS |
| State | Zustand + TanStack Query v5 |
| Backend | Django 5 + Django REST Framework |
| DB | MySQL 8 |
| Auth | JWT (djangorestframework-simplejwt) |
| Task Queue | Celery + Redis |
| Infra | Docker + docker-compose |

---

## Quick Start

### Prerrequisitos

- Docker Desktop
- Python 3.11+
- Node.js 20+

### Con Docker (Recomendado)

```bash
git clone https://github.com/Mynor-Urrutia/QFinance.git
cd QFinance

cp backend/.env.example backend/.env
# Editá .env con tus valores

docker-compose up
```

Acceso:
- Frontend: http://localhost:5173
- API: http://localhost:8000
- Admin: http://localhost:8000/admin

### Desarrollo Local (Sin Docker)

#### Backend

```bash
cd backend

python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

pip install -r requirements.txt

python manage.py migrate
python manage.py createsuperuser  # opcional

python manage.py runserver
```

#### Frontend

```bash
cd frontend

npm install
npm run dev
```

---

## Estructura del Proyecto

```
QFinance/
├── backend/
│   ├── apps/
│   │   ├── core/           # Modelos base (TenantMixin)
│   │   ├── users/          # Auth, usuarios, tenants
│   │   ├── transactions/   # Transacciones, categorías
│   │   ├── debts/          # Deudas, pagos
│   │   ├── goals/          # Metas de ahorro
│   │   ├── evaluations/    # Evaluación de compras
│   │   ├── fixed_expenses/ # Gastos fijos
│   │   ├── assets/         # Activos
│   │   └── notifications/  # Notificaciones
│   ├── config/             # Django settings
│   ├── conftest.py         # Fixtures de pytest
│   ├── pytest.ini
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── api/            # Cliente Axios
│       ├── components/     # Componentes UI
│       ├── pages/          # Páginas
│       ├── stores/         # Zustand stores
│       ├── hooks/          # Custom hooks
│       └── types/          # TypeScript types
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
└── CHANGELOG.md
```

---

## API Endpoints

### Autenticación
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Registrar usuario |
| POST | `/api/auth/login/` | Login (retorna JWT) |
| POST | `/api/auth/logout/` | Logout |
| GET | `/api/auth/profile/` | Perfil del usuario |
| POST | `/api/auth/token/refresh/` | Refrescar token |

### Transacciones
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET/POST | `/api/transactions/` | Listar/Crear transacciones |
| GET/PUT/DELETE | `/api/transactions/{id}/` | Detalle/Editar/Eliminar |
| GET | `/api/transactions/summary/` | Resumen mensual |
| GET/POST | `/api/transactions/categories/` | Categorías |

### Deudas
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET/POST | `/api/debts/` | Listar/Crear deudas |
| GET/PUT/DELETE | `/api/debts/{id}/` | Detalle/Editar/Eliminar |
| POST | `/api/debts/{id}/payments/` | Registrar pago |

### Metas
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET/POST | `/api/goals/` | Listar/Crear metas |
| GET/PUT/DELETE | `/api/goals/{id}/` | Detalle/Editar/Eliminar |
| POST | `/api/goals/{id}/contribute/` | Agregar contribución |

### Evaluación de Compras
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/evaluations/evaluate/` | Evaluar viabilidad de compra |
| GET | `/api/evaluations/history/` | Historial de evaluaciones |

---

## Tests

```bash
cd backend

# Correr tests
pytest

# Con coverage
pytest --cov=apps --cov-report=html
```

---

## Roadmap

- [x] v0.1.0 — Foundation: Auth, estructura base, multi-tenant
- [ ] v0.2.0 — Transacciones y Dashboard
- [ ] v0.3.0 — Control de Deudas
- [ ] v0.4.0 — Metas de Ahorro
- [ ] v0.5.0 — Evaluación de Compras
- [ ] v0.6.0 — Notificaciones (Web Push + Telegram)
- [ ] v1.0.0 — Release público

---

## Versionado

Este proyecto sigue [Semantic Versioning](https://semver.org/lang/es/). Ver [CHANGELOG.md](CHANGELOG.md) para el historial de cambios.

---

## Licencia

[MIT](LICENSE)
