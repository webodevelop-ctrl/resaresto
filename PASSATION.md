## Fait
- Côté client : site public en anglais (#12 à #19), page Privatiser (#11), réservation à 8 rétablie (#9), lien d'annulation rétabli dans l'e-mail (#10), limites contre les abus (#1).
- Côté équipe : recherche de clients (#20), export CSV (#3), heure de réception (#6), script de rappel la veille (#23).
- CI verte sur `main` (`fb149f7`), version qui tourne aussi sur le staging, port 3001. Après l'incident du 1er janvier (#27), `/api/health` répond 503 s'il manque une migration (#26).

## En cours
- Une pull request de documentation à relire : `README.md`, `docs/architecture.md`, le skill `passation` et cette note. `SPEC.md` reste à compléter (recherche, rappel, `language`).

## À surveiller lundi
- Téléphone : envoyer à Lina la liste des numéros trop courts. Leur sort est à décider avant de retirer `phone`, que le site lit encore (#21, #22).
- Rappels : `npm run reminders` n'est pas planifié, et deux lancements le même jour envoient deux e-mails. La colonne `language` n'est jamais remplie : tout est noté `fr`.
- Mise en ligne : migrer d'abord, puis attendre le 200 de `/api/health`. Issues à relire pour les fermer : #8 (anglais livré, traductions non relues par une personne anglophone) et #27.
