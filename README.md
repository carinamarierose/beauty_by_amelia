# Beauty by Amelia

Nettside med booking, priser, galleri, «Om meg» og admin. Next.js + Turso (SQLite) – gratis på Vercel.

## Kjøre lokalt
```bash
npm install
npm run dev        # http://localhost:3000
```
Lokalt brukes filen `local.db`, og admin-passordet er `amelia` (kun i dev). Admin: `/admin`.

## Publisere gratis
1. **Database (Turso, gratis):** `turso db create beauty-by-amelia`, deretter `turso db show beauty-by-amelia --url` og `turso db tokens create beauty-by-amelia`.
2. **Vercel:** importer GitHub-repoet og legg inn miljøvariabler (se `.env.example`):
   `ADMIN_PASSWORD`, `SESSION_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`.
   Tabeller og tjenester opprettes automatisk ved første besøk.
3. Valgfritt: `RESEND_API_KEY` + `OWNER_EMAIL` for e-post ved ny booking (og bekreftelse til kunden når eget domene er verifisert i Resend), `GOOGLE_PLACE_ID` + `GOOGLE_PLACES_API_KEY` for Google-omtaler, `GOOGLE_REVIEW_URL` for «Skriv en omtale».

## Hva Amelia styrer selv i /admin
Kalender (blokkere tid/dager/ferie, avlyse timer), tjenester og priser, åpningstider, «Om meg» med utdanning og diplomer (med bilde), galleri.

## Ting som står hardkodet
- Timma-vurdering og utvalgte omtaler: `lib/site.ts`
- Startdata for tjenester (hentet fra Timma, varigheter er anslag): `lib/seed.ts` (brukes bare første gang)
