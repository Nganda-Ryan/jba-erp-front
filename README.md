# JBA ERP Front

Portail interne JBA Digital (Next.js 16, App Router). Les appels métier passent par des Server Actions vers le worker Hono `core-api`.

## Prérequis

- Node.js 20+
- API locale : [jba-erp-backend](../../HONO/jba-erp-backend) sur `http://127.0.0.1:8787`

## Démarrage

```bash
cp .env.example .env.local
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). Compte seed : `admin@jba.local`.

## Architecture

Voir `JBA_ERP/ARCHITECTURE.md` et `JBA_ERP/PROJECT-STRUCTURE.md`.

Chaîne par domaine : `types/dto` → `services` → `actions` → `hooks` → `*Client.tsx`.
