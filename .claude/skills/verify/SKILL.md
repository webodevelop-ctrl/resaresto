---
name: verify
description: Lancer et piloter RésaResto pour vérifier un changement dans l'application réelle (API et tableau de bord).
---

# Vérifier RésaResto

- La base est le conteneur `resaresto-db`, déjà démarré. Ne lance ni `migrate` ni `seed`.
- Lance `npm run dev` en arrière-plan, puis attends que `http://localhost:3000/login` réponde.
- Choisis un créneau avec `GET /api/availability?date=AAAA-MM-JJ` (jours ouverts : mardi à samedi).
- Écran : script Node avec `chromium` de `@playwright/test`. Connexion sur `/login` avec le compte de démo, puis `/dashboard?date=AAAA-MM-JJ&service=dinner`. Attends `networkidle` avant de remplir un formulaire.
- Le tableau de bord se met à jour en 5 secondes au plus : attends avant de lire l'écran après un appel d'API.
- L'écran vérifie les places avant l'envoi. Pour voir le `409` de l'API, intercepte le POST avec `page.route` et remplis le créneau avant de le laisser partir.

## Nettoyer

Note l'identifiant de chaque réservation créée et annule-la, même en cas d'erreur : `PATCH /api/reservations/:id` avec `{"status":"cancelled"}`, connecté. La ligne reste en base. Puis arrête le serveur que tu as lancé.
