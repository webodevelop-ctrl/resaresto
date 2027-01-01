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
| `/privatiser` | Public | Privatiser le restaurant : présentation et appel téléphonique |
| `/reservation/[token]` | Public, par lien | Voir sa réservation et l'annuler |
| `/login` | Public | Connexion de l'équipe |
| `/dashboard` | Équipe | Service du jour, autres dates, ajout d'un collègue |
| `/dashboard/creneaux` | Équipe | Régler la capacité des créneaux |

Sans connexion, les pages `/dashboard` renvoient vers `/login`.

### Langues

- Le site public existe en français et en anglais. L'espace équipe et les e-mails restent en français.
- Le français garde ses adresses ; l'anglais les reprend sous `/en` (`/en`, `/en/reserver`). Le visiteur choisit sa langue par le lien « EN » ou « FR » de l'en-tête ; le site ne la devine pas et ne la mémorise pas.
- Une page est traduite dès qu'elle existe sous `app/(en)/en/`. Les pages client le sont toutes. `/en/login` et `/en/dashboard` renvoient vers la page française, avec leurs paramètres.
- Une adresse inconnue sous `/en` affiche la page 404 en anglais. Son statut vient de `proxy.ts`, d'après la liste `FRENCH_FALLBACKS` (`lib/i18n.ts`) : **toute nouvelle page anglaise s'y ajoute**, sinon elle s'affiche avec un statut 404 et les moteurs de recherche l'ignorent.
- Les textes vivent dans `lib/texts/`, un fichier par page, avec le français et l'anglais ; `site.ts` porte ceux de l'en-tête et du pied de page. Les plats sont traduits dans `lib/menu.ts`, à côté de leur prix.
- Une page anglaise appelle l'API avec l'en-tête `X-Lang: en` (`callApi`, option `lang`), pour recevoir les messages d'erreur dans sa langue. Sans lui, l'API répond en français.
- L'e-mail de confirmation ouvre la page française de la réservation ; le lien « EN » mène à la version anglaise.
- Pour traduire une page : son fichier dans `lib/texts/`, un composant commun qui reçoit `lang`, une page sous `app/(fr)/` et une sous `app/(en)/en/`, `translatedPath` sur `SiteHeader`, et son premier segment dans `FRENCH_FALLBACKS`. Modèle : `components/home/home-page.tsx`.

### Accueil

- Une page très soignée, sur téléphone comme sur ordinateur, en français et en anglais.
- Contenu : présentation, carte (fixe, écrite dans le code), horaires, adresse, téléphone, accès à la réservation.
- Coordonnées fictives : 12 rue de l'Exemple, 75000 Paris, 01 99 00 12 34.
- Une barre de réservation (jour, personnes, heure) sur la photo d'ouverture. Elle ouvre `/reserver?date=&partySize=&time=`. Elle propose 20h00 le premier jour ouvert ; une fois 20h00 passé, l'horaire suivant du jour, puis le jour ouvert suivant. Ce n'est qu'un choix par défaut. Au-delà de 8 personnes, une ligne sous la barre mène à `/privatiser`. « Réserver une table » reste ensuite accessible dans l'en-tête, ou en bas de l'écran sur téléphone.
- Couleurs, typographie et mouvement : `DESIGN.md`. Photos : `public/photos/`. Carte : `lib/menu.ts`.
- L'adresse ouvre un plan. Un lien partagé affiche la photo de la salle ; son adresse absolue vient de `SITE_URL`, à définir au moment du `build`.
- Une adresse inconnue affiche une page 404, avec la réservation et le téléphone : en français (`app/global-not-found.tsx`), ou en anglais sous `/en` (`components/not-found-page.tsx` pour les deux).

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
3. Il saisit son nom, son e-mail et son téléphone (obligatoires), et une note (facultative). Un numéro incomplet est refusé ; un numéro étranger s'écrit avec son indicatif.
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
- **Service du jour** : réservations d'aujourd'hui par créneau, avec nom, nombre de personnes, téléphone, note, date et heure de réception (« Reçue le 12 janvier à 23h30 », heure de Paris), statut et total de couverts par créneau.
- **Mise à jour automatique** : toute réservation, annulation ou modification de statut apparaît en 5 secondes au plus, sans recharger la page. **[H pour le délai]**
- **Statuts** : `booked` (prévu), `arrived` (arrivé), `no_show` (absent), `cancelled` (annulé). Un membre peut corriger une erreur entre prévu, arrivé et absent. Arrivé et absent ne sont acceptés qu'à partir du jour de la réservation.
- **Gestion** : consulter une autre date, annuler une réservation, ajouter une réservation prise par téléphone. **[H]**
- Une réservation par téléphone respecte la capacité du créneau, mais peut dépasser 8 personnes. L'e-mail y est facultatif. **[H]**

## 6. Technique

- Next.js (App Router), TypeScript, Tailwind, shadcn/ui.
- API REST ; PostgreSQL avec `pg` et des migrations SQL.
- E-mails par SMTP avec nodemailer (`lib/mailer.ts`, variables `SMTP_*`), envoyés après la réponse ; Mailpit en local. Sans `SMTP_HOST`, l'objet va dans le journal, avec le lien sauf en production ; jamais le nom ni l'adresse.
- Tests : Vitest et Playwright. Intégration continue : GitHub Actions.
- Code, API et base en anglais ; interface en français, site public aussi en anglais ; e-mails en français.

### Données

Trois tables :

- `users` : `id`, `email` (unique), `password_hash`, `created_at`.
- `slots` : `id`, `time` (unique), `capacity` (10 par défaut).
- `reservations` : `id`, `date`, `slot_id`, `party_size`, `name`, `email`, `phone`, `phone_e164`, `note`, `status`, `cancel_token_hash`, `created_at`. `phone` garde le numéro tel qu'il a été saisi ; `phone_e164` le porte au format international (`+33612345678`, règle dans `lib/phone.ts`), vide pour les anciens numéros incomplets.

Les migrations créent les tables et les 8 horaires. `npm run seed` remet les données de démo à neuf : il crée le compte d'équipe de démo s'il manque, remet les créneaux à 10 couverts, efface **toutes** les réservations et en recrée dix, fictives, sur les deux prochains jours d'ouverture, aujourd'hui compris, dont 6 couverts à 20h00 le premier. La commande peut être relancée sans créer de doublons et refuse de s'exécuter en production, ou sur une base qui n'est pas locale, sauf si `ALLOW_SEED_HOST` porte le nom exact de son hôte.

### API

| Méthode et route | Accès | Rôle |
|---|---|---|
| `GET /api/health` | Public | État du service : `200` si l'application et la base répondent, `503` si la base échoue, ne répond pas en 3 secondes ou s'il reste une migration à appliquer (son nom va dans le journal, jamais dans la réponse) |
| `POST /api/auth`, `DELETE /api/auth` | Public / équipe | Connexion, déconnexion |
| `POST /api/users` | Équipe | Ajouter un collègue |
| `GET /api/slots` | Équipe | Lire les créneaux et leur capacité |
| `PATCH /api/slots/:id` | Équipe | Changer la capacité d'un créneau |
| `GET /api/availability?date=` | Public | Places restantes par créneau (`time`, `remaining`) ; `400` si le jour n'est pas réservable |
| `POST /api/reservations` | Public / équipe | Réserver ; connecté, un membre peut dépasser 8 personnes et omettre l'e-mail |
| `GET /api/reservations?date=` | Équipe | Réservations d'une date |
| `GET /api/reservations/export?date=` | Équipe | Export CSV des réservations non annulées d'une date (heure, personnes, nom, e-mail, téléphone) ; bouton « Exporter en CSV » du tableau de bord |
| `PATCH /api/reservations/:id` | Équipe | Changer le statut ou annuler |
| `GET /api/reservations/token/:token` | Public, par lien | Lire sa réservation |
| `DELETE /api/reservations/token/:token` | Public, par lien | Annuler (statut `cancelled`, la ligne est conservée) |

Erreurs : `400` saisie invalide, `401` non connecté, `404` introuvable, `409` créneau complet, annulation devenue impossible, arrivée ou absence marquée avant le jour, e-mail d'équipe déjà utilisé ou trop de réservations à venir pour un e-mail, `429` trop de réservations ou d'essais de connexion, `503` base injoignable ou migration à appliquer (`/api/health`).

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

Réglage de la capacité par date, plan de salle, plusieurs restaurants, compte client, modification d'une réservation par le client, paiement ou acompte, SMS, e-mail de rappel, e-mails et espace équipe en anglais, modification de la carte par l'équipe, rôles, suppression de compte et réinitialisation du mot de passe en ligne.

## Liste d'attente

Statut : cadrée, pas encore construite

Les mots **alerte**, **créneau**, **horaire** et **inscription** sont définis dans `GLOSSAIRE.md`.

### But

Remplir les places qui se libèrent, en prévenant les clients qui n'ont pas pu réserver le créneau voulu.

### Comportement attendu

**Inscription**

- Dans `/reserver`, un lien « Me prévenir » apparaît sous chaque heure qui n'a pas assez de places pour le groupe, même si elle n'affiche pas « Complet ».
- Il n'apparaît pas si la capacité de l'horaire est à 0, ni une fois l'heure du créneau passée.
- Il ouvre un court formulaire qui demande seulement l'e-mail : le jour, l'heure et le nombre de personnes (1 à 8) sont déjà choisis.
- Une inscription vaut pour un seul créneau. Le client peut s'inscrire séparément pour un autre.
- Un e-mail confirme l'inscription. Il précise que ce n'est pas une réservation, que le premier qui réserve obtient la table, et contient un lien de retrait.

**Alerte**

- Elle part quand une annulation (client ou équipe) ou une hausse de capacité fait repasser le créneau de « pas assez » à « assez de places » pour le groupe. Elle repart à chaque nouvelle occasion, jusqu'à l'heure du créneau.
- Tous les inscrits dont le groupe tient dans les places libres sont prévenus en même temps. Aucune place n'est gardée : le premier qui réserve obtient la table, qu'il soit inscrit ou non.
- Son lien ouvre `/reserver` avec le jour, l'heure et le nombre de personnes remplis. Le client saisit son nom, son e-mail et son téléphone, comme pour toute réservation. Si les places sont reprises, la page le dit et l'inscription reste valable.

**Fin d'une inscription**

- Le client se retire par son lien : l'ouvrir ne retire rien, seul un clic sur le bouton le fait.
- Elle prend fin aussi quand il réserve ce créneau avec le même e-mail.
- Les inscriptions dont la date est passée sont effacées à l'inscription suivante, quel que soit le client.

**Limites**

- Une inscription par e-mail et par créneau. Se réinscrire sur le même créneau met à jour le nombre de personnes.
- 3 inscriptions en cours au plus par e-mail, et 10 inscriptions par heure par adresse IP.

**Équipe**

- Le service du jour montre le nombre d'inscriptions par créneau, sans noms ni actions.

### Hors périmètre

- SMS, et téléphone ou nom du client à l'inscription.
- Inscription par l'équipe d'un client qui appelle.
- Places gardées, priorité selon l'ordre d'inscription, réservation d'office.
- Inscription à plusieurs créneaux à la fois.
- Changement des libellés « Complet » et « Non réservable ».
- Tâche planifiée.

### Décisions

- **Prévenir tous les inscrits concernés, sans garder de place** : aucune place n'est bloquée et aucun délai de réponse n'est à gérer. En contrepartie, l'ordre d'inscription ne donne pas de priorité.
- **Inscription possible dès qu'il manque des places pour le groupe** : pour un groupe de 4, « 2 places » est un refus au même titre que « Complet ».
- **Pas de liste d'attente sur un horaire à capacité 0** : l'équipe l'a fermé, l'attente serait vaine.
- **Un seul créneau par inscription** : plus simple à comprendre.
- **E-mail et nombre de personnes seulement** : l'alerte passe par e-mail et l'équipe ne rappelle pas.
- **Alerte à chaque nouvelle occasion** : sinon, un client arrivé trop tard la première fois attendrait pour rien.
- **Une hausse de capacité prévient aussi** : les places sont tout aussi réelles. Un seul réglage peut donc déclencher des alertes pour plusieurs dates.
- **Arrêt à l'heure du créneau** : une alerte après l'heure n'a pas de sens. La règle de réservation, qui porte sur le jour, ne change pas.
- **Retrait par un bouton à confirmer** : comme pour l'annulation, un antivirus de messagerie qui ouvre les liens ne doit rien déclencher.
- **Limites contre les abus** : les mêmes seuils que pour les réservations.
- **Un simple nombre pour l'équipe** : il montre la demande sans ajouter de travail.
- **Inscriptions passées effacées à l'inscription suivante** : ces données ne servent plus, et cela évite une tâche planifiée. En contrepartie, des e-mails restent en base plus longtemps si personne ne s'inscrit.
- **Libellés inchangés** : c'est un autre sujet. Un horaire à capacité 0 affiche donc « Complet » au client, sans lien « Me prévenir ».

### Critères de réussite

- [ ] Avec 8 couverts pris sur 10, un groupe de 4 peut s'inscrire ; un groupe de 2 peut réserver et ne voit pas « Me prévenir ».
- [ ] L'inscription envoie un e-mail de confirmation avec un lien de retrait.
- [ ] Une annulation qui libère assez de places envoie une alerte aux groupes qui tiennent, et à eux seuls.
- [ ] Une hausse de capacité fait de même.
- [ ] Une annulation sur un créneau qui avait déjà assez de places pour un groupe ne le prévient pas de nouveau.
- [ ] Le lien de l'alerte ouvre `/reserver` avec le jour, l'heure et le nombre de personnes remplis.
- [ ] Deux inscrits prévenus qui réservent en même temps ne font jamais dépasser la capacité.
- [ ] Ouvrir le lien de retrait ne retire rien ; confirmer met fin aux alertes.
- [ ] Après une réservation avec le même e-mail, le client ne reçoit plus d'alerte pour ce créneau.
- [ ] Se réinscrire sur le même créneau met à jour le nombre de personnes, sans créer de doublon.
- [ ] L'API refuse l'inscription sur un horaire à capacité 0, sur un créneau dont l'heure est passée, pour 0 ou 9 personnes, et au-delà des limites.
- [ ] Une nouvelle inscription efface celles dont la date est passée.
- [ ] Le service du jour montre le nombre d'inscriptions par créneau, sans donnée personnelle.
