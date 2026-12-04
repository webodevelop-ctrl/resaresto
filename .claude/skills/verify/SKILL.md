---
name: verify
description: Vérifier un changement de RésaResto dans l'application lancée (API et tableau de bord).
---

# Vérifier RésaResto

## Lancer

- Vérifier que le port 3000 est libre, puis `npm run dev` en arrière-plan.
- La base de développement est déjà migrée et remplie. `npm run migrate` et `npm run seed` sont réservés à l'humain.

## Piloter

- API : `GET /api/availability?date=&partySize=` et `POST /api/reservations` (JSON) sont publics.
- Personnel : `POST /api/auth` avec le compte de démo (voir CLAUDE.md). Le cookie est `Secure` : en HTTP local, un client comme `urllib` doit le renvoyer lui-même dans l'en-tête `Cookie`.
- Interface : Playwright sur `/login`, puis `/dashboard` (champ date, « Nouvelle réservation », « Annuler » puis « Oui, annuler »).

## Nettoyer

- Nommer les réservations de test `TEST ...` et noter les capacités avant de les changer (`GET` / `PUT /api/slots`).
- Annuler avec `PATCH /api/reservations/:id` ; une réservation `arrived` ou `no_show` repasse d'abord en `confirmed`.
- Les lignes annulées restent en base : c'est normal.
