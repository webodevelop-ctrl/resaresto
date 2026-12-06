# RésaResto

Le site de Chez Lina, un restaurant, avec la réservation en ligne. Le produit est décrit dans `SPEC.md` : pages, données, règle des couverts, e-mails, API. Lis-le avant de commencer une tâche. Si une décision change, mets-le à jour.

## Pile

Next.js (App Router, TypeScript, Tailwind, shadcn/ui), PostgreSQL avec `pg` (un seul pool, dans `lib/db.ts`, lu sur `DATABASE_URL`), e-mails par SMTP avec `nodemailer`, Vitest, Playwright.

## Commandes (créées avec le squelette)

- `npm run dev` : le site, sur le port 3000
- `npm run test` : les tests unitaires (Vitest)
- `npm run test:e2e` : les tests de bout en bout (Playwright)
- `npm run lint`, `npm run build`, `npm start`
- `npm run migrate` : applique les migrations. Seul l'humain la lance.
- `npm run seed` : remet les données de démo à neuf (compte de démo, créneaux, réservations de démo). Seul l'humain le lance.
- En ligne (AWS), c'est le démarrage du service qui applique les migrations puis remplit une base vide (`scripts/start.ts`, SPEC §8). Déploiement : workflows « Déployer » et « Détruire », que l'humain lance.

## Conventions

- Code et identifiants en anglais ; interface et messages en français.
- Tests unitaires à côté du code, sans vraie base : PostgreSQL y est remplacé par un double.
- Tests de bout en bout dans `e2e/`, Chromium seul, compte de démo `demo@example.com` / `demo1234`.
- Migrations SQL dans `migrations/`, avec un bloc `-- up` et un bloc `-- down`.

## Pièges

- Le dossier n'est pas vide : écris le squelette toi-même, sans `create-next-app`. Prettier en fait partie.
- Un seul fuseau, Europe/Paris. Une réservation porte un jour (`AAAA-MM-JJ`) et un créneau (`20:00`), jamais un instant : aucune conversion d'heure. Lis les colonnes `date` de PostgreSQL en texte (`AAAA-MM-JJ`), jamais en objet `Date`.
- Les secrets vivent dans `.env`, écrit à la main : ne le lis pas, ne l'écris pas. `.env.example`, sans secret, est versionné.
