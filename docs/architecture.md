# Architecture

Une seule application Next.js sert les pages et l'API. Elle parle à une base PostgreSQL et à un serveur SMTP. Les règles du produit sont dans [`SPEC.md`](../SPEC.md).

## Vue d'ensemble

```mermaid
flowchart TB
  client["Navigateur du client"]
  team["Navigateur de l'équipe"]
  human["Humain ou planificateur externe"]

  subgraph app["Application Next.js"]
    proxy["proxy.ts<br/>statut 404 sous /en/…"]
    public["Pages publiques<br/>app/(fr), app/(en)/en"]
    dashboard["Espace équipe<br/>app/(fr)/dashboard"]
    api["API REST<br/>app/api"]
    lib["Règles et accès aux données<br/>lib/"]
    mailer["lib/mailer.ts"]
  end

  scripts["scripts/<br/>migrate, seed, reminders"]
  db[("PostgreSQL")]
  smtp["Serveur SMTP<br/>Mailpit en local"]

  client -->|"/en/…"| proxy --> public
  client --> public
  client -->|"fetch, X-Lang: en"| api
  team --> dashboard
  team -->|"fetch, cookie de session"| api
  dashboard -->|"lecture au premier affichage"| lib
  api --> lib
  api -->|"après la réponse"| mailer
  lib -->|"pool unique, lib/db.ts"| db
  mailer --> smtp
  human --> scripts
  scripts --> db
  scripts -->|"reminders"| mailer
```

| Dossier | Rôle |
|---|---|
| `app/(fr)/`, `app/(en)/en/` | Une page par adresse et par langue. Les pages publiques appellent un composant commun, qui reçoit `lang` |
| `app/api/` | Dans chaque dossier, `route.ts` branche les vraies dépendances sur `handler.ts`, que les tests appellent avec des doubles |
| `components/` | Composants partagés ; `components/ui/` vient de shadcn/ui |
| `lib/` | Règles, requêtes SQL, session, e-mails ; `lib/texts/` porte les textes des deux langues |
| `migrations/` | Fichiers SQL, appliqués dans l'ordre de leur nom et notés dans `schema_migrations` |
| `scripts/` | Commandes lancées à la main, exécutées par Node sans compilation |
| `e2e/` | Tests Playwright |

## Réserver en ligne

```mermaid
sequenceDiagram
  actor C as Client
  participant P as /reserver
  participant A as API
  participant D as PostgreSQL
  participant M as SMTP

  C->>P: choisit un jour
  P->>A: GET /api/availability?date=
  A->>D: créneaux et réservations du jour
  A-->>P: places restantes par horaire
  C->>P: envoie le formulaire
  P->>A: POST /api/reservations
  A->>A: valide la saisie, compte l'adresse IP
  A->>D: BEGIN
  A->>D: verrou sur l'e-mail, compte ses réservations à venir
  A->>D: verrou sur l'horaire (FOR UPDATE), compte les places
  alt assez de places
    A->>D: INSERT puis COMMIT
    A-->>P: 201
    A-)M: confirmation, avec le lien d'annulation
  else complet, ou déjà 3 réservations à venir
    A->>D: COMMIT, sans rien écrire
    A-->>P: 409
  end
```

- Le verrou sur l'horaire fait attendre les demandes simultanées : la capacité n'est jamais dépassée.
- Un e-mail qui échoue est journalisé ; la réservation reste valable.
- Seule l'empreinte SHA-256 du jeton d'annulation est en base. Le lien ne peut donc pas être reconstruit : le rappel de la veille n'en contient pas.

## Espace équipe

- La session est un cookie signé (HMAC-SHA256), valable 12 heures, sans table dédiée. `withSession` protège les routes d'API, `requireSession` les pages `/dashboard`.
- Le service du jour relit les créneaux et les réservations par l'API toutes les 4 secondes, tant que l'onglet est visible. Il n'y a ni WebSocket, ni cache partagé.

## Données

```mermaid
erDiagram
  slots ||--o{ reservations : "reçoit"
  slots {
    integer id PK
    text time UK "20:00"
    integer capacity "10 par défaut"
  }
  reservations {
    integer id PK
    date date
    integer slot_id FK
    integer party_size
    text name
    text email "facultatif"
    text phone "tel que saisi"
    text phone_e164 "facultatif"
    text note "facultatif"
    text status "booked, arrived, no_show, cancelled"
    text cancel_token_hash UK "facultatif"
    timestamptz created_at
    text language "fr par défaut"
  }
  users {
    integer id PK
    text email UK
    text password_hash "scrypt"
    timestamptz created_at
  }
```

- `schema_migrations` est créée par `npm run migrate`, pas par une migration.
- `language` est lue, mais aucun code ne l'écrit encore : toutes les nouvelles réservations valent `fr`.
- `phone_e164` est écrite, mais pas encore lue par l'application (issue #21).

## Mise en ligne

- Le `Dockerfile` produit une image autonome (`output: "standalone"`), sans secret, qui embarque `migrations/` mais pas `scripts/`.
- Le `HEALTHCHECK` de l'image appelle `/api/health` : `200` si la base répond et qu'aucune migration ne manque, `503` sinon. Il signale le problème sans bloquer la mise en ligne.
- `deploy.staging.json` décrit le staging local (port 3001). Aucun script du dépôt ne le lit.
- La CI GitHub Actions lance le lint, les tests unitaires et le build. Les tests de bout en bout se lancent en local.

## Limites connues

- Les limites de requêtes par adresse IP et par e-mail de connexion sont en mémoire : un redémarrage les efface, et deux instances compteraient séparément. Le plafond de 3 réservations à venir, lui, est vérifié en base.
- L'adresse IP est la dernière de `X-Forwarded-For` : en production, il faut un proxy, et un seul, devant l'application.
- `npm run reminders` n'est planifié nulle part, et l'envoi d'un rappel n'est pas noté en base.
