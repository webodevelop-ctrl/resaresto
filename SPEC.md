# RésaResto — Spécification

Version 1 — 4 décembre 2026

Les points marqués **(défaut)** n'ont pas été tranchés pendant l'entretien : ce sont des propositions, à confirmer ou corriger.

## 1. Objectif

Le site d'un seul restaurant, **Chez Lina**, bistrot à Paris, avec réservation en ligne confirmée automatiquement et un espace de gestion pour le personnel. Le projet s'appelle **RésaResto**.

Interface et e-mails en français. Code (noms, commentaires, schéma) en anglais.

## 2. Périmètre

### Inclus
- Accueil soigné, avec des photos d'illustration, utilisable sur téléphone : carte, horaires, adresse (avec lien d'itinéraire), téléphone.
- Réservation en ligne sans compte client.
- E-mail de confirmation avec lien d'annulation.
- Espace personnel : comptes, réservations, saisie téléphonique, annulation, arrivé/absent, service du jour actualisé seul, réglage des capacités.

### Hors périmètre
- Plusieurs restaurants.
- Galerie, actualités, gestion des photos depuis l'interface.
- Modification de la carte depuis l'interface (carte fixe).
- Plan de salle, attribution de tables.
- Fermetures ou capacités exceptionnelles pour une date précise (jours fériés, congés).
- Modification d'une réservation (on annule et on recrée).
- Suppression d'un compte, changement ou réinitialisation de mot de passe.
- Paiement, acompte, empreinte bancaire, SMS, liste d'attente.

## 3. Informations du restaurant (fictives)

- Nom : Chez Lina
- Adresse : 12 rue de l'Exemple, 75000 Paris
- Téléphone : 01 99 00 12 34
- Ouvert du mardi au samedi ; fermé dimanche et lundi.

| Service | Créneaux |
|---|---|
| Midi | 12h00, 12h30, 13h00, 13h30 |
| Soir | 19h30, 20h00, 20h30, 21h00 |

La carte est inventée pour le projet (entrées, plats, desserts, prix en euros) et stockée dans un fichier du code (`lib/menu.ts`).

## 4. Règles de réservation

### Capacité
- Capacité par créneau d'une **semaine type** (jour de semaine + heure), soit 40 valeurs. Valeur initiale : 10 couverts.
- Chaque valeur est réglable séparément depuis l'espace personnel **(défaut)**. 0 ferme le créneau, chaque semaine. Maximum 1000 couverts **(défaut)**.
- Chaque créneau est indépendant : une table réservée à 12h00 n'occupe pas de place à 12h30.
- Places restantes = capacité − somme des couverts des réservations non annulées de cette date et de ce créneau. Les réservations « arrivé » et « absent » comptent toujours.
- La capacité ne peut jamais être dépassée par une nouvelle réservation, **y compris par le personnel**.
- Deux demandes simultanées ne doivent pas pouvoir dépasser la capacité.
- Baisser une capacité n'annule aucune réservation existante ; le créneau n'en accepte simplement plus **(défaut)**.

### Dates
- « Aujourd'hui » se calcule dans le fuseau **Europe/Paris**.
- Réservable d'aujourd'hui à aujourd'hui + 60 jours inclus, jamais un jour passé.
- Seul le jour est vérifié, pas l'heure : tout créneau du jour reste réservable, même si son heure est passée (choix voulu).
- Dimanche et lundi ne sont pas réservables.

### Taille du groupe
- En ligne : 1 à 8 personnes. Au-delà, le site invite à appeler le 01 99 00 12 34.
- Saisie par le personnel : plus de 8 personnes autorisé, dans la limite des places restantes **(défaut)**.
- Nom : 100 caractères au plus. Téléphone : 6 à 30 caractères (chiffres, espaces, `( ) . -`, `+` initial) **(défaut)**.

### Limites du formulaire public
- Pas plus de **3 réservations à venir par adresse e-mail** : sont comptées les réservations `confirmed` d'aujourd'hui ou d'après, quelle que soit leur source.
- Pas plus de **10 réservations par heure et par adresse IP** : seules les réservations réellement créées comptent **(défaut)**.
- Au-delà, réponse 429 qui invite à appeler. La saisie par le personnel n'est pas limitée.
- Le compteur par IP est en mémoire : il repart de zéro au redémarrage et suppose un seul processus **(défaut)**.
- L'adresse IP est la dernière valeur de `X-Forwarded-For`. En production, un reverse proxy qui y ajoute l'adresse du client est **obligatoire** : sans lui, le client choisit cette valeur et contourne la limite.

### Statuts
`confirmed` (confirmée), `cancelled` (annulée), `arrived` (arrivé), `no_show` (absent).

- Une réservation naît `confirmed`.
- Le personnel peut passer `confirmed` à `arrived`, `no_show` ou `cancelled`.
- `arrived` et `no_show` peuvent revenir à `confirmed` pour corriger une erreur **(défaut)**.
- `cancelled` est définitif.
- `arrived` et `no_show` ne sont possibles que le jour de la réservation ou après **(défaut)**.

## 5. Parcours client

### Pages
- `/` : accueil (présentation, carte, horaires, adresse, téléphone, bouton « Réserver »).
- `/reserver` : formulaire.
- `/reservation/[token]` : voir sa réservation et l'annuler.
- Toute autre adresse : « Page introuvable » en français, avec le téléphone et un retour à l'accueil.

### Réserver
1. Choisir le nombre de personnes et la date.
2. Choisir un créneau parmi ceux qui ont assez de places ; les autres apparaissent complets.
3. Saisir nom, e-mail, téléphone (obligatoires) et une note (facultative, 500 caractères max **(défaut)**).
4. Valider : la réservation est confirmée immédiatement, un récapitulatif s'affiche et l'e-mail part.

Si le créneau s'est rempli entre-temps, un message clair le dit, la saisie est conservée et un autre créneau peut être choisi.

Si l'envoi de l'e-mail échoue, la réservation reste valable ; l'écran le signale et invite à appeler pour annuler **(défaut)**.

### Annuler
- Le lien de l'e-mail contient un jeton aléatoire non devinable.
- Ouvrir le lien affiche la réservation ; l'annulation demande un clic de confirmation (un antivirus de messagerie qui visite le lien n'annule rien).
- Possible jusqu'au jour de la réservation inclus, si elle est encore `confirmed`.
- L'annulation libère les places. Après une annulation par le lien, un e-mail le confirme ; une annulation par le personnel n'en envoie aucun.

### E-mails
- Écrits dans `lib/mailer.ts`, en texte seul, envoyés par SMTP (variables de `.env.example`). Sans `SMTP_HOST`, ils sont écrits dans le journal **avec le lien d'annulation** et considérés comme non envoyés.
- Confirmation : « [Chez Lina] Votre table du <jour> à <heure> », avec le lien `APP_URL/reservation/<token>`. Annulation : « [Chez Lina] Votre réservation est annulée ».
- Ni le nom ni la note n'y figurent : n'importe qui peut faire envoyer cet e-mail à n'importe quelle adresse **(défaut)**.
- Avec des identifiants SMTP, la connexion chiffrée est exigée **(défaut)**.
- La page du lien ne montre pas la note d'une réservation saisie par le personnel **(défaut)**.
- L'envoi est abandonné après 5 secondes **(défaut)**.
- `APP_URL` est obligatoire en production ; en développement, `http://localhost:3000` par défaut **(défaut)**.

## 6. Espace personnel

Utilisable sur téléphone et tablette.

| Page | Contenu |
|---|---|
| `/login` | Connexion |
| `/dashboard` | Service du jour, autres dates, saisie téléphonique, équipe **(défaut pour la répartition)** |
| `/dashboard/creneaux` | Capacités de la semaine type |

### Comptes
- Un compte par membre : e-mail (unique) et mot de passe (12 caractères minimum **(défaut)**).
- En développement, `npm run seed` crée un compte de démonstration. En production, le premier compte est créé par une commande dédiée sur le serveur **(défaut)**.
- Un membre connecté ajoute un collègue en saisissant son e-mail et un mot de passe initial **(défaut)**.
- Tous les membres ont les mêmes droits.
- L'e-mail est enregistré en minuscules, sans espaces autour ; le mot de passe fait 128 caractères au plus **(défaut)**.

Limite acceptée : sans retrait de compte ni changement de mot de passe, un ancien employé conserve son accès. Seule une intervention en base peut le couper.

### Fonctions
- **Connexion.**
- **Service du jour** : réservations du jour, groupées par midi/soir puis par créneau, avec nom, couverts, téléphone, note, statut et total de couverts / capacité. Actions : arrivé, absent, annuler (avec confirmation).
- **Autres dates** : consulter les réservations d'une date, passée ou future.
- **Nouvelle réservation (téléphone)** : date, créneau, couverts, nom et téléphone obligatoires, e-mail et note facultatifs **(défaut)**. Si l'e-mail est saisi, la confirmation est envoyée. Un créneau sans assez de places est **refusé**. Mêmes règles de dates qu'en ligne.
- **Capacités** : grille de la semaine type.
- **Équipe** : liste des membres, ajout d'un collègue.

Organisation de `/dashboard` : le service du jour d'abord, avec le choix de la date ; « Nouvelle réservation » déplie le formulaire ; l'équipe est repliée en bas. Une réservation arrivée ou absente propose « Remettre en confirmée ».

### Actualisation automatique
Le service du jour se met à jour sans rechargement : les nouvelles réservations, annulations et changements de statut apparaissent en **10 secondes au plus** **(défaut)**, par interrogation régulière de l'API. Une perte de connexion est signalée à l'écran. Après minuit, l'écran passe au nouveau jour.

## 7. Technique

- Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui.
- API REST (route handlers).
- PostgreSQL avec `pg` (sans ORM) et migrations SQL versionnées.
- E-mails SMTP avec nodemailer ; Mailpit en local.
- Tests : Vitest (règles et API), Playwright (parcours).
- Docker, GitHub Actions, puis AWS.

### Données

Trois tables.

| Table | Champs principaux |
|---|---|
| `users` | id, email (unique), password_hash, created_at |
| `slots` | id, weekday, time, capacity — unique (weekday, time) |
| `reservations` | id, slot_id, date, party_size, name, email (nullable), phone, note, status, source (`online` / `phone`), cancel_token_hash, created_at, updated_at |

Les 40 créneaux (10 couverts chacun) sont créés par une migration **(défaut)**.

### Données de démonstration
`npm run seed` remet les données de démonstration à neuf, en une seule transaction :

- crée le compte de démonstration s'il manque (un compte existant n'est pas modifié) ;
- remet tous les créneaux à 10 couverts ;
- **efface toutes les réservations**, puis en crée dix sur les deux prochains jours d'ouverture, aujourd'hui compris ;
- le premier jour : 6 couverts à 20h00 et un créneau complet (12h30) ; statuts variés, « arrivé » et « absent » seulement si ce jour est aujourd'hui **(défaut)**.

La commande peut être relancée sans créer de doublons. Elle refuse de s'exécuter en production, et sur toute base dont `DATABASE_URL` ne désigne pas `localhost`, `127.0.0.1` ou `::1`, même sans `NODE_ENV` **(défaut)**. Seule exception : le démarrage du service en ligne remplit une base **vide** (§8).

### API

Six groupes de routes. Le détail des méthodes et sous-routes est une proposition **(défaut)**.

| Méthode et route | Rôle | Accès |
|---|---|---|
| `POST /api/auth`, `DELETE /api/auth` | Connexion, déconnexion | public / personnel |
| `GET /api/users`, `POST /api/users` | Équipe : liste, ajout | personnel |
| `GET /api/slots`, `PUT /api/slots` | Capacités de la semaine type | personnel |
| `GET /api/availability?date=&partySize=` | Créneaux et disponibilité | public |
| `POST /api/reservations` | Réserver en ligne, ou saisie téléphonique si connecté | public / personnel |
| `GET /api/reservations?date=` | Liste d'une date | personnel |
| `PATCH /api/reservations/:id` | Changer le statut | personnel |
| `GET /api/reservations/token/:token` | Lire sa réservation | jeton |
| `DELETE /api/reservations/token/:token` | Annuler (statut `cancelled`, rien n'est effacé) | jeton |
| `GET /api/health` | État de l'application et de la base | public |

`GET /api/availability` répond `{ "slots": [{ "time": "20:00", "available": true }] }`, sans le nombre de places restantes. Il applique les règles de dates et refuse (400) un `partySize` hors de 1 à 8, même connecté **(défaut)**.

`GET /api/health` répond 200 `{ "status": "ok" }` si la base exécute une requête, sinon 503 `{ "status": "error" }`, y compris sans réponse après 3 secondes **(défaut)**. La réponse ne détaille pas l'erreur, écrite dans le journal.

`POST /api/reservations` répond `{ reservation, emailSent }`. `GET /api/reservations/token/:token` répond `{ reservation, cancellable }` ; `DELETE` y ajoute `emailSent`.

Sur `POST /api/reservations`, la source (`online` ou `phone`) et les règles associées sont déduites de la session, jamais d'un champ envoyé par le client.

Codes d'erreur : 400 (saisie invalide), 401 (non connecté), 404 (introuvable), 409 (créneau plein, transition interdite, e-mail déjà utilisé), 429 (limite du formulaire public atteinte).

### Sécurité et données personnelles **(défaut)**
- Toutes les règles sont vérifiées côté serveur.
- Mots de passe hachés (argon2id) ; session dans un cookie signé (sans table de sessions), `HttpOnly`, `Secure`, `SameSite=Lax`, valable 30 jours.
- Le cookie est signé avec `SESSION_SECRET` (32 caractères minimum). Chaque requête vérifie que le compte existe encore : le supprimer en base coupe l'accès aussitôt.
- La déconnexion efface le cookie du navigateur ; sans table de sessions, une copie du cookie reste valable jusqu'à son expiration.
- Les corps JSON ne sont acceptés qu'avec `Content-Type: application/json` (protection contre les requêtes forgées).
- Connexion : même réponse que le compte existe ou non ; succès et déconnexion répondent 204.
- Seul le hachage des jetons d'annulation est stocké.
- Requêtes SQL paramétrées.
- Mention sur le formulaire indiquant l'usage des données.
- Secrets dans des variables d'environnement, jamais dans le dépôt.

Seule la réservation publique est limitée (§4) ; la connexion ne l'est pas pour l'instant.

## 8. Environnements et livraison

1. **Développement** : Docker Compose (application, PostgreSQL, Mailpit).
2. **Staging local** : image de production dans Docker, base partagée avec le développement (choix voulu), Mailpit.
3. **CI** : GitHub Actions installe depuis le lockfile puis exécute lint, tests unitaires (Vitest) et build, sans base de données. Les tests de bout en bout (Playwright) restent sur la machine de développement.
4. **Production** : AWS, région eu-north-1 (Stockholm), une seule pile CloudFormation (`infra/stack.yml`) **(décidé)** :
   - ECS Express Mode (Fargate, une seule tâche de 0,25 vCPU et 1 Go, car le compteur par IP est en mémoire) derrière un ALB en HTTPS, sur l'adresse `*.ecs.eu-north-1.on.aws` fournie par AWS ; l'ALB ajoute l'IP du client à `X-Forwarded-For` ;
   - Aurora Serverless v2 PostgreSQL, 0 à 1 ACU, en pause après 5 minutes sans requête, non publique ; la reprise prend 15 à 30 secondes ;
   - pas de SMTP : les e-mails vont dans CloudWatch Logs, avec le lien d'annulation ;
   - mots de passe de la base et du cookie générés par la pile dans Secrets Manager ;
   - le health check de l'ALB vise `/`, jamais `/api/health` : celui-ci interroge la base, qui ne se mettrait plus jamais en pause et ferait tuer la tâche pendant sa reprise ;
   - GitHub Actions : « Déployer » et « Détruire », lancés à la main, avec la clé d'un utilisateur IAM aux droits limités (secrets `AWS_ACCESS_KEY_ID` et `AWS_SECRET_ACCESS_KEY`). « Détruire » supprime tout, base comprise, sans sauvegarde ;
   - **à chaque démarrage du service** (`scripts/start.ts`) : les migrations, puis les données de démo si la base n'a ni compte ni réservation **(décidé, exception à `npm run seed`)**. Le compte de démo `demo@example.com` / `demo1234` existe donc sur le site en ligne.

## 9. Design

Direction décidée pour l'accueil : moderne et très aéré, grande photo en ouverture, « Chez Lina » en très grand, typographie contemporaine affirmée, un seul accent bleu franc, « Réserver une table » toujours à portée (collé en bas sur téléphone, avec « Appeler »), apparitions discrètes au défilement ; ni rétro, ni cadres, ni dégradés, ni effet de verre. Les photos (`public/photos/`, sources dans `sources.md`) sont d'illustration et signalées comme telles. Accessibilité visée : WCAG 2.2 niveau AA (contrastes, navigation au clavier, champs étiquetés notamment). Les textes vouvoient, sur un ton simple et chaleureux. En cas d'arbitrage, le client passe avant le personnel. Le contexte produit pour le design est résumé dans `PRODUCT.md`.

## 10. Étapes

1. Socle : projet, Docker, migrations, CI.
2. Règles de réservation et API, avec tests.
3. Design.
4. Accueil, réservation, e-mail, annulation.
5. Espace personnel.
6. Staging local et recette.
7. Mise en ligne sur AWS.

## 11. Critères d'acceptation

- [ ] L'accueil affiche carte, horaires, adresse et téléphone, avec la mention « Photos d'illustration », sans défilement horizontal à 360 px de large.
- [ ] Une réservation valide est confirmée immédiatement et l'e-mail apparaît dans Mailpit.
- [ ] Un créneau à 10 couverts réservés refuse un 11e, en ligne comme au téléphone.
- [ ] Deux réservations simultanées pour les dernières places : une seule réussit.
- [ ] Dimanche, lundi, jour passé et J+61 sont refusés ; J et J+60 acceptés (mardi à samedi).
- [ ] Un créneau du jour dont l'heure est passée reste réservable.
- [ ] 9 personnes en ligne : refus avec invitation à appeler.
- [ ] Le lien d'annulation libère les places après confirmation ; sa simple ouverture ne change rien.
- [ ] Le lien n'annule plus après le jour de la réservation, ni si elle est marquée arrivé ou absent.
- [ ] Une réservation faite en ligne apparaît sur le service du jour ouvert, sans rechargement, en 10 secondes au plus.
- [ ] Le personnel peut marquer arrivé ou absent, annuler et saisir une réservation.
- [ ] Un changement de capacité d'un créneau n'affecte que ce jour de semaine et cette heure.
- [ ] Un membre ajoute un collègue, qui peut se connecter.
- [ ] `/dashboard`, `/dashboard/creneaux` et les routes réservées au personnel sont inaccessibles sans connexion.
- [ ] Sur une base migrée, `npm run seed` fournit des données de démonstration utilisables.

## 12. À trancher avant la mise en ligne

- Limite de requêtes sur la connexion (écartée pour l'instant).
- Reverse proxy qui écrit `X-Forwarded-For`, nécessaire à la limite par IP.
- Durée de conservation des données clients et mentions légales.
- Fermetures exceptionnelles : hors périmètre, donc le site accepte les réservations les jours fériés et pendant les congés dès qu'ils tombent du mardi au samedi.
- Choix AWS, domaine et expéditeur des e-mails.
