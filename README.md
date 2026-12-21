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

Ouvrir [http://localhost:3000](http://localhost:3000). Compte seed : `admin` / `user1234`.

## Production (Cloudflare Access)

Le portail Vercel doit être servi sur un hostname DNS Cloudflare (Access ne protège pas `*.vercel.app`). En production, `AUTH_MODE=access` : plus de formulaire mot de passe, session ouverte après l’OTP Access. Détail dashboard : dépôt backend `documentation/cloudflare-access.md`.

Variables Vercel (Production), jamais commitées :

- `AUTH_MODE=access`
- `CF_ACCESS_TEAM_DOMAIN`
- `CF_ACCESS_AUD` (AUD de l’application Access du hostname portail)
- `CF_ACCESS_CLIENT_ID` / `CF_ACCESS_CLIENT_SECRET` (service token BFF)

## Architecture

Voir `JBA_ERP/ARCHITECTURE.md` et `JBA_ERP/PROJECT-STRUCTURE.md`.

Chaîne par domaine : `types/dto` → `services` → `actions` → `hooks` → `*Client.tsx`.
