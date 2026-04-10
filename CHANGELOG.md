# Changelog

Todos los cambios notables de QFinance se documentan en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/)
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

---

## [Unreleased]

## [0.1.0] — 2026-04-10

### Added
- Arquitectura multi-tenant base (modelo `Tenant` + `TenantMixin`)
- Autenticación JWT con djangorestframework-simplejwt
- Registro, login, logout y refresco de token
- Perfil de usuario
- Módulo `transactions`: transacciones y categorías con resumen mensual
- Módulo `debts`: deudas y registro de pagos
- Módulo `goals`: metas de ahorro con contribuciones
- Módulo `evaluations`: evaluación de viabilidad de compras
- Módulo `fixed_expenses`: gastos fijos recurrentes
- Módulo `assets`: activos del usuario
- Módulo `notifications`: infraestructura de notificaciones
- Frontend React 18 + TypeScript + Vite con Zustand y TanStack Query
- Dockerización completa (backend + frontend + MySQL + Redis)
- Suite de tests con pytest + pytest-django + factory-boy
- Fixtures de conftest: `api_client`, `tenant`, `user`, `authenticated_client`

[Unreleased]: https://github.com/Mynor-Urrutia/QFinance/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Mynor-Urrutia/QFinance/releases/tag/v0.1.0
