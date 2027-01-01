# RésaResto

Le site de Chez Lina, un restaurant, avec la réservation en ligne. Le produit est décrit dans `SPEC.md` : pages, données, règle des couverts, e-mails, API. Lis-le avant de commencer une tâche. Si une décision change, mets-le à jour.

## Pile

Next.js (App Router, TypeScript, Tailwind, shadcn/ui), PostgreSQL avec `pg` (un seul pool, dans `lib/db.ts`, lu sur `DATABASE_URL`), e-mails par SMTP avec `nodemailer`, Vitest, Playwright.

## Commandes

- `npm run dev` : le site, sur le port 3000
- `npm run test` : les tests unitaires (Vitest)
- `npm run test:e2e` : les tests de bout en bout (Playwright), sur le port 3000 ou celui de `PORT`
- `npm run lint`, `npm run build`, `npm start`
- `npm run migrate` : applique les migrations. Seul l'humain la lance.
- `npm run seed` : remet les données de démo à neuf (compte de démo, créneaux, réservations de démo). Seul l'humain le lance.

## Conventions

- Code et identifiants en anglais ; interface et messages en français. Le site public est aussi en anglais : ses textes vont dans `lib/texts/`, un fichier par page (voir « Langues » dans `SPEC.md`).
- Tests unitaires à côté du code, sans vraie base : PostgreSQL y est remplacé par un double.
- Tests de bout en bout dans `e2e/`, Chromium seul, compte de démo `demo@example.com` / `demo1234`.
- Migrations SQL dans `migrations/`, avec un bloc `-- up` et un bloc `-- down`.

## Pièges

- Un seul fuseau, Europe/Paris. Une réservation porte un jour (`AAAA-MM-JJ`) et un créneau (`20:00`), jamais un instant : aucune conversion d'heure. Lis les colonnes `date` de PostgreSQL en texte (`AAAA-MM-JJ`), jamais en objet `Date`.
- Un instant (`createdAt`, par exemple) s'affiche à l'heure de Paris : passe toujours `timeZone: "Europe/Paris"` à `Intl.DateTimeFormat`. Sans lui, le test passe sur un Mac à l'heure de Paris et échoue en CI, qui tourne en UTC. Pour vérifier : `TZ=UTC npm run test`.
- Les secrets vivent dans `.env`, écrit à la main : ne le lis pas, ne l'écris pas. `.env.example`, sans secret, est versionné.
