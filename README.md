# RésaResto

Le site de Chez Lina, un restaurant : pages publiques en français et en anglais, réservation en ligne, et un espace pour l'équipe (service du jour, capacité des créneaux, recherche d'un client).

Next.js (App Router, TypeScript, Tailwind), PostgreSQL avec `pg`, e-mails par SMTP avec `nodemailer`.

## Installer en local

Il faut Node.js 24 ou plus (la CI utilise Node 26) et Docker.

1. Installer les dépendances, et le navigateur des tests :

   ```sh
   npm ci
   npx playwright install chromium
   ```

2. Démarrer PostgreSQL et Mailpit, qui reçoit les e-mails à la place des clients :

   ```sh
   docker run -d --name resaresto-db -p 127.0.0.1:5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=resaresto -v resaresto-pgdata:/var/lib/postgresql postgres:18
   docker run -d --name resaresto-mail -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit
   ```

3. Créer `.env`, puis le compléter à la main :

   ```sh
   cp .env.example .env
   openssl rand -base64 32
   ```

   - `DATABASE_URL` : `postgresql://postgres:postgres@localhost:5432/resaresto`
   - `SESSION_SECRET` : la valeur affichée par `openssl`
   - `SMTP_HOST=localhost` et `SMTP_PORT=1025`

4. Créer les tables, puis les données de démo. **`seed` efface toutes les réservations** ; il refuse une base non locale, sauf si `ALLOW_SEED_HOST` porte le nom de son hôte.

   ```sh
   npm run migrate
   npm run seed
   ```

5. Lancer le site :

   ```sh
   npm run dev
   ```

Le site est sur <http://localhost:3000>, l'espace équipe sur <http://localhost:3000/login> (`demo@example.com` / `demo1234`) et les e-mails sur <http://localhost:8025>.

## Commandes

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement, port 3000 |
| `npm run build` | Version de production |
| `npm start` | Sert cette version, port 3000 |
| `npm run lint` | ESLint, format Prettier et types TypeScript |
| `npm run format` | Met le code en forme avec Prettier |
| `npm run test` | Tests unitaires (Vitest), sans base de données |
| `TZ=UTC npm run test` | Les mêmes, dans le fuseau de la CI |
| `npm run test:e2e` | Tests de bout en bout (Playwright) |
| `npm run migrate` | Applique les migrations en attente ; lancée par un humain seulement |
| `npm run seed` | Remet les données de démo à neuf ; lancée par un humain seulement |
| `npm run reminders` | Envoie les rappels des réservations de demain |
| `npm run reminders -- 2027-01-09` | Les mêmes, pour un autre jour |

- Après un clone, `npx next typegen` crée `next-env.d.ts`, que Git ignore et dont `npm run lint` a besoin. La CI le lance aussi.
- Les tests de bout en bout démarrent le site, ou reprennent celui qui tourne. Il leur faut la base, le compte de démo et Mailpit. Ils écrivent dans la base, puis annulent leurs réservations ; les lignes annulées restent.
- `npm run reminders` n'est pas planifié par le projet, et rien ne retient ce qui est déjà parti : **lancé deux fois le même jour, il envoie deux rappels**.

## Variables d'environnement

| Variable | Rôle | Sans elle |
|---|---|---|
| `DATABASE_URL` | Connexion à PostgreSQL | Toute lecture de la base échoue |
| `SESSION_SECRET` | Signe le cookie de session, 32 caractères au moins | La connexion de l'équipe échoue |
| `APP_URL` | Adresse du site dans les e-mails | `SITE_URL`, puis `http://localhost:3000` |
| `SITE_URL` | Adresse de l'image des liens partagés ; à donner au `build` | `http://localhost:3000` |
| `SMTP_HOST` | Serveur d'envoi | Rien ne part : l'objet va dans le journal |
| `SMTP_PORT` | Port du serveur d'envoi | `587` |
| `SMTP_USER`, `SMTP_PASSWORD` | Compte du serveur d'envoi | Envoi sans compte |
| `SMTP_FROM` | Expéditeur | `Chez Lina <reservation@example.com>` |

Les tests de bout en bout lisent aussi `PORT` (3000 par défaut) et `MAILPIT_URL` (`http://localhost:8025` par défaut).

## Image Docker

```sh
docker build --build-arg SITE_URL=http://localhost:3002 -t resaresto:local .
docker run -d --name resaresto-app -p 127.0.0.1:3002:3000 -e DATABASE_URL=postgresql://postgres:postgres@host.docker.internal:5432/resaresto -e SESSION_SECRET="$(openssl rand -base64 32)" -e APP_URL=http://localhost:3002 -e SMTP_HOST=host.docker.internal -e SMTP_PORT=1025 resaresto:local
curl http://localhost:3002/api/health
```

- `host.docker.internal` désigne la machine hôte avec Docker Desktop.
- L'image n'applique aucune migration. Tant qu'il en manque une, `/api/health` répond `503` : lancer `npm run migrate` depuis le dépôt avant de mettre en ligne.
- L'image ne contient pas `scripts/` : `migrate` et `reminders` se lancent depuis le dépôt.

## Documentation

- [`SPEC.md`](SPEC.md) : pages, règles de réservation, données, API
- [`docs/architecture.md`](docs/architecture.md) : schémas d'architecture
- [`DESIGN.md`](DESIGN.md) : règles visuelles ; [`PRODUCT.md`](PRODUCT.md) : produit ; [`GLOSSAIRE.md`](GLOSSAIRE.md) : vocabulaire
- [`CLAUDE.md`](CLAUDE.md) : conventions et pièges du code
