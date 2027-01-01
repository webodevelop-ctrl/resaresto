# Relectures de code

Consignes pour relire le code de RésaResto. Les règles du produit sont dans `SPEC.md`, les conventions dans `CLAUDE.md`.

## Important

Réserve « Important » à ces quatre cas :

- **Un compte de couverts faux.** Places restantes = capacité du créneau − couverts des réservations non annulées à cette date. Exemples : une absence (`no_show`) qui libère des places, un nombre négatif, ou deux demandes simultanées qui dépassent la capacité.
- **Une route qui saute le contrôle de session.** Toute route d'API marquée « Équipe » dans `SPEC.md` passe par `withSession` (`lib/auth.ts`), et les pages `/dashboard` renvoient vers `/login` sans session. Les routes marquées « Public » n'ont pas de session : ce n'est pas un défaut.
- **Des données de clients là où elles ne devraient pas être.** Nom, e-mail ou téléphone dans un journal, un message d'erreur, une URL ou une réponse publique. `/reservation/[token]` ne montre ni l'e-mail ni le téléphone. Dans le code, les tests et les données de démo, ces données sont fictives.
- **Une migration sans bloc `-- down`.** Chaque fichier de `migrations/` a un bloc `-- up` et un bloc `-- down` qui l'annule.

Pour chaque « Important », cite le fichier et la ligne, et décris le cas concret qui pose problème.

## Nit

- Le style et le nommage sont des « Nit » au plus, jamais des « Important ».
- Trois « Nit » au plus par relecture : garde les plus utiles et tais les autres.

## À ne pas signaler

Ce que la CI vérifie déjà :

- le lint (ESLint) ;
- le formatage (Prettier) ;
- les erreurs de types (TypeScript) ;
- les tests en échec.
