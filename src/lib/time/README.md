# Temps (ERP-39)

- Instants API (ISO UTC) : `formatInstant(iso, userTimezone)` avec `useSessionUser().timezone ?? DEFAULT_IANA_TIMEZONE`.
- Jours métier : chaînes `YYYY-MM-DD` via `formatBusinessDate` / `weekStart` (lundi).
- Pas de calcul de délais ouvrés côté navigateur (réservé au back BE-23).