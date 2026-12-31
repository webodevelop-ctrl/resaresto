# RésaResto : spécification

Site de **Chez Lina**, un bistrot à Paris : une page d'accueil publique, la réservation en ligne et un espace pour l'équipe. Un seul restaurant.

Les points marqués **[H]** sont des hypothèses, non confirmées. Elles sont regroupées en section 9.

## 1. Utilisateurs

- **Client** : consulte le site, réserve et annule, sans compte.
- **Membre de l'équipe** : se connecte et gère le service. Tous les membres ont les mêmes droits.

## 2. Pages

| Page | Accès | Rôle |
|---|---|---|
| `/` | Public | Accueil |
| `/reserver` | Public | Réserver |
| `/reservation/[token]` | Public, par lien | Voir sa réservation et l'annuler |
| `/login` | Public | Connexion de l'équipe |
| `/dashboard` | Équipe | Service du jour, autres dates, ajout d'un collègue |
| `/dashboard/creneaux` | Équipe | Régler la capacité des créneaux |

Sans connexion, les pages `/dashboard` renvoient vers `/login`.

### Accueil

- Une page très soignée, sur téléphone comme sur ordinateur, en français.
- Contenu : présentation, carte (fixe, écrite dans le code), horaires, adresse, téléphone, accès à la réservation.
- Coordonnées fictives : 12 rue de l'Exemple, 75000 Paris, 01 99 00 12 34.
- Une barre de réservation (jour, personnes, heure) sur la photo d'ouverture. Elle ouvre `/reserver?date=&partySize=&time=`. Elle propose 20h00 le premier jour ouvert ; une fois 20h00 passé, l'horaire suivant du jour, puis le jour ouvert suivant. Ce n'est qu'un choix par défaut. Au-delà de 8 personnes, une ligne sous la barre invite à appeler. « Réserver une table » reste ensuite accessible dans l'en-tête, ou en bas de l'écran sur téléphone.
- Couleurs, typographie et mouvement : `DESIGN.md`. Photos : `public/photos/`. Carte : `lib/menu.ts`.
- L'adresse ouvre un plan. Un lien partagé affiche la photo de la salle ; son adresse absolue vient de `SITE_URL`, à définir au moment du `build`.
- Une adresse inconnue affiche une page 404 en français, avec la réservation et le téléphone (`app/not-found.tsx`).

## 3. Règles de réservation

| Règle | Valeur |
|---|---|
| Jours ouverts | Mardi à samedi (fermé dimanche et lundi) |
| Créneaux du midi | 12h00, 12h30, 13h00, 13h30 |
| Créneaux du soir | 19h30, 20h00, 20h30, 21h00 |
| Capacité | 10 couverts par créneau par défaut, réglable créneau par créneau |
| Taille d'une réservation en ligne | 1 à 8 personnes ; au-delà, le site invite à appeler |
| Dates possibles | D'aujourd'hui à aujourd'hui + 60 jours inclus |
| Fuseau horaire | Europe/Paris |

- Le contrôle de date porte sur **le jour, pas l'heure** : un créneau d'aujourd'hui reste réservable même si son heure est passée.
- Une réservation ne compte que dans son créneau d'arrivée. Quatre personnes à 19h30 ne retirent rien à 20h00. **[H]**
- Places restantes = capacité du créneau − couverts des réservations non annulées à cette date. Une absence ne libère pas de places. **[H]**
- L'équipe règle la capacité de chacun des 8 horaires dans `/dashboard/creneaux`. La valeur vaut pour toutes les dates. **[H]** À 0, l'horaire n'est plus réservable.
- Baisser une capacité n'annule aucune réservation existante : les places restantes affichent alors 0, jamais un nombre négatif.
- Deux demandes simultanées ne doivent jamais faire dépasser la capacité.
- Il n'y a pas de plan de salle.

## 4. Parcours client

### Réserver

1. Le client choisit la date et le nombre de personnes.
2. Le site affiche les créneaux ; ceux qui n'ont pas assez de places sont désactivés.
3. Il saisit son nom, son e-mail et son téléphone (obligatoires), et une note (facultative).
4. La réservation est confirmée aussitôt, à l'écran et par e-mail (« [Chez Lina] Votre table du <jour> à <heure> »).

`/reserver` reprend le jour, les personnes et l'heure choisis sur l'accueil ; une valeur absente ou impossible est remplacée par le choix par défaut. Une fois la table réservée, la confirmation remplace le formulaire, à la même adresse : la photo d'ouverture de l'accueil en haut, le détail de la réservation sur fond blanc dessous.

Si le créneau s'est rempli entre-temps, le client voit un message clair, conserve sa saisie et choisit un autre créneau. Si l'envoi de l'e-mail échoue, la réservation reste valable et l'erreur est journalisée.

### Annuler

- L'e-mail récapitule la réservation et contient un lien d'annulation unique, impossible à deviner.
- Le lien ouvre `/reservation/[token]`, qui affiche la réservation. Seul un clic sur le bouton annule, pour éviter une annulation par un antivirus de messagerie qui ouvre les liens.
- L'annulation libère les places immédiatement. Un e-mail la confirme (« [Chez Lina] Votre réservation est annulée »), qu'elle vienne du client ou de l'équipe, si une adresse est connue.
- Le lien est `APP_URL/reservation/<token>`. La page ne montre ni l'e-mail ni le téléphone. Seule l'empreinte du token est en base.
- Elle est possible jusqu'au jour de la réservation inclus, tant que le client n'est pas marqué arrivé ou absent. **[H]**
- Un lien déjà utilisé affiche que la réservation est annulée.

## 5. Espace équipe

- **Connexion** : un compte par membre, avec e-mail et mot de passe, et une déconnexion.
- **Collègues** : un membre connecté ajoute un collègue en saisissant son e-mail et un mot de passe initial. **[H]** En local, le premier compte est créé par `npm run seed`.
- **Service du jour** : réservations d'aujourd'hui par créneau, avec nom, nombre de personnes, téléphone, note, statut et total de couverts par créneau.
- **Mise à jour automatique** : toute réservation, annulation ou modification de statut apparaît en 5 secondes au plus, sans recharger la page. **[H pour le délai]**
- **Statuts** : `booked` (prévu), `arrived` (arrivé), `no_show` (absent), `cancelled` (annulé). Un membre peut corriger une erreur entre prévu, arrivé et absent. Arrivé et absent ne sont acceptés qu'à partir du jour de la réservation.
- **Gestion** : consulter une autre date, annuler une réservation, ajouter une réservation prise par téléphone. **[H]**
- Une réservation par téléphone respecte la capacité du créneau, mais peut dépasser 8 personnes. L'e-mail y est facultatif. **[H]**

## 6. Technique

- Next.js (App Router), TypeScript, Tailwind, shadcn/ui.
- API REST ; PostgreSQL avec `pg` et des migrations SQL.
- E-mails par SMTP avec nodemailer (`lib/mailer.ts`, variables `SMTP_*`), envoyés après la réponse ; Mailpit en local. Sans `SMTP_HOST`, l'objet va dans le journal, avec le lien sauf en production ; jamais le nom ni l'adresse.
- Tests : Vitest et Playwright. Intégration continue : GitHub Actions.
- Code, API et base en anglais ; interface et e-mails en français.

### Données

Trois tables :

- `users` : `id`, `email` (unique), `password_hash`, `created_at`.
- `slots` : `id`, `time` (unique), `capacity` (10 par défaut).
- `reservations` : `id`, `date`, `slot_id`, `party_size`, `name`, `email`, `phone`, `note`, `status`, `cancel_token_hash`, `created_at`.

Les migrations créent les tables et les 8 horaires. `npm run seed` remet les données de démo à neuf : il crée le compte d'équipe de démo s'il manque, remet les créneaux à 10 couverts, efface **toutes** les réservations et en recrée dix, fictives, sur les deux prochains jours d'ouverture, aujourd'hui compris, dont 6 couverts à 20h00 le premier. La commande peut être relancée sans créer de doublons et refuse de s'exécuter en production, ou sur une base qui n'est pas locale, sauf si `ALLOW_SEED_HOST` porte le nom exact de son hôte.

### API

| Méthode et route | Accès | Rôle |
|---|---|---|
| `GET /api/health` | Public | État du service : `200` si l'application et la base répondent, `503` si la base échoue ou ne répond pas en 3 secondes |
| `POST /api/auth`, `DELETE /api/auth` | Public / équipe | Connexion, déconnexion |
| `POST /api/users` | Équipe | Ajouter un collègue |
| `GET /api/slots` | Équipe | Lire les créneaux et leur capacité |
| `PATCH /api/slots/:id` | Équipe | Changer la capacité d'un créneau |
| `GET /api/availability?date=` | Public | Places restantes par créneau (`time`, `remaining`) ; `400` si le jour n'est pas réservable |
| `POST /api/reservations` | Public / équipe | Réserver ; connecté, un membre peut dépasser 8 personnes et omettre l'e-mail |
| `GET /api/reservations?date=` | Équipe | Réservations d'une date |
| `PATCH /api/reservations/:id` | Équipe | Changer le statut ou annuler |
| `GET /api/reservations/token/:token` | Public, par lien | Lire sa réservation |
| `DELETE /api/reservations/token/:token` | Public, par lien | Annuler (statut `cancelled`, la ligne est conservée) |

Erreurs : `400` saisie invalide, `401` non connecté, `404` introuvable, `409` créneau complet, annulation devenue impossible, arrivée ou absence marquée avant le jour, e-mail d'équipe déjà utilisé ou trop de réservations à venir pour un e-mail, `429` trop de réservations ou d'essais de connexion, `503` base injoignable (`/api/health`).

### Sécurité

- Toutes les règles sont vérifiées côté serveur.
- Mots de passe hachés ; session dans un cookie signé à durée limitée, sans table dédiée, `HttpOnly`, `Secure` (en HTTPS) et `SameSite`.
- Formulaire public : 3 réservations à venir au plus par adresse e-mail, 10 réservations par heure par adresse IP. L'équipe connectée n'est pas limitée.
- Connexion : 10 échecs par adresse IP et 20 par e-mail sur 15 minutes, puis `429`.
- Les compteurs par IP et par e-mail de connexion sont en mémoire : un redémarrage les remet à zéro, et chaque instance a les siens. L'IP est la dernière adresse de `X-Forwarded-For` : il faut un proxy, et un seul, devant l'application. À revoir au choix du déploiement.
- Le nom, repris dans les e-mails, tient sur une ligne de 60 caractères au plus, sans adresse web.
- Mot de passe d'un collègue : 12 caractères au moins.
- Aucune donnée personnelle dans les journaux ; secrets fournis par variables d'environnement.

## 7. Étapes

1. Design : direction visuelle, photos, textes et carte.
2. Développement et tests.
3. Staging local avec Docker : application, PostgreSQL et Mailpit.
4. Mise en ligne sur AWS, en fin de projet. Services AWS, domaine et fournisseur SMTP choisis à ce moment-là.

## 8. Critères d'acceptation

- [ ] Un client réserve depuis un téléphone et reçoit l'e-mail dans Mailpit.
- [ ] Sont refusés par l'API : dimanche, lundi, hier, aujourd'hui + 61 jours, 0 ou 9 personnes, un horaire inexistant.
- [ ] Aujourd'hui et aujourd'hui + 60 jours sont acceptés s'ils tombent un jour ouvert.
- [ ] Avec 8 couverts pris sur 10, une demande de 2 passe et une demande de 3 reçoit `409`.
- [ ] Des demandes simultanées sur les dernières places ne dépassent jamais la capacité.
- [ ] Un membre change la capacité d'un créneau dans `/dashboard/creneaux` ; les disponibilités suivent et les autres créneaux ne changent pas.
- [ ] Ouvrir le lien d'annulation n'annule rien ; confirmer annule et libère les places.
- [ ] Une nouvelle réservation pour aujourd'hui apparaît dans le service du jour sans recharger.
- [ ] Un membre marque un client arrivé ou absent ; un second écran ouvert le reflète.
- [ ] Un membre ajoute un collègue, qui peut se connecter.
- [ ] Sans connexion, aucune donnée de l'espace équipe n'est accessible.
- [ ] `npm run seed` remplit une base vide et peut être relancé sans doublons.
- [ ] Le projet complet démarre en local avec Docker, et les tests passent dans GitHub Actions.

## 9. Hypothèses à confirmer

1. **Décompte** : seules les arrivées comptent dans un créneau, pas les clients encore à table.
2. **Réglage de la capacité** : par horaire, pour toutes les dates. Conséquence : l'équipe ne peut pas fermer seulement un jour férié ou un soir précis.
3. **Absences** : un client absent ne libère pas ses places.
4. **Annulation** : possible jusqu'au jour même inclus.
5. **Réservations par téléphone** : saisies par l'équipe, dans la limite de la capacité, e-mail facultatif.
6. **Collègues** : mot de passe initial saisi par le membre qui ajoute le compte.
7. **Mise à jour du service** : 5 secondes au plus.

À décider avant la mise en ligne : durée de conservation des données des clients, mentions légales, création du premier compte en production et adaptation des limites de requêtes au déploiement.

## 10. Hors périmètre

Réglage de la capacité par date, plan de salle, plusieurs restaurants, compte client, modification d'une réservation par le client, paiement ou acompte, SMS, e-mail de rappel, version anglaise, modification de la carte par l'équipe, rôles, suppression de compte et réinitialisation du mot de passe en ligne.
