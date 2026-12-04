# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Les clients (public prioritaire).** Ils consultent la carte, les horaires, l'adresse et le téléphone, puis réservent sans créer de compte, surtout depuis leur téléphone. Ils reviennent parfois par le lien de l'e-mail pour revoir ou annuler leur réservation.

**Le personnel.** Il consulte le service du jour sur téléphone ou tablette, pendant le service, saisit les réservations prises au téléphone, marque les arrivées et les absences, annule, règle les capacités et ajoute des collègues. Tous les membres ont les mêmes droits.

Quand les deux s'opposent, le client passe en premier ; l'espace personnel doit rester simple et efficace.

## Product Purpose

RésaResto est le site d'un seul restaurant, Chez Lina, bistrot à Paris. Il présente le restaurant, permet de réserver en ligne avec une confirmation immédiate, et donne au personnel un espace pour gérer les réservations.

Réussir, c'est : un client réserve sans appeler et sait aussitôt que sa table est confirmée ; le personnel voit le service du jour à jour sans recharger la page ; la capacité d'un créneau n'est jamais dépassée.

## Positioning

Non décidé : on n'affirme rien au-delà de « bistrot à Paris ». Aucun style de cuisine, aucune histoire, aucune spécialité à mettre en avant tant que ce n'est pas tranché.

## Operating Context

- Ouvert du mardi au samedi, fermé dimanche et lundi. Midi : 12h00 à 13h30 ; soir : 19h30 à 21h00, un créneau toutes les 30 minutes.
- Un seul fuseau, Europe/Paris.
- Les clients reçoivent une confirmation par e-mail avec un lien d'annulation.
- Le personnel reçoit aussi des réservations par téléphone et les saisit lui-même.
- Au-delà de 8 personnes, le client est invité à appeler.

## Capabilities and Constraints

`SPEC.md` fait foi pour les pages, les données, la règle des couverts, les e-mails, l'API et le hors-périmètre ; `CLAUDE.md` pour la pile technique et les conventions.

- Interface et e-mails en français.
- Carte fixe, inventée pour le projet, stockée dans le code.
- Réservable d'aujourd'hui à 60 jours.
- Pas de galerie, de paiement, de SMS, de liste d'attente ni de plan de salle.
- Les points marqués **(défaut)** dans `SPEC.md` restent des propositions à confirmer.

## Brand Commitments

- Noms : **Chez Lina** (le restaurant, ce que voit le public), **RésaResto** (le projet).
- Voix : vouvoiement, ton simple et chaleureux.
- Accueil moderne et aéré, ouvert par une grande photo, « Chez Lina » en très grand, typographie contemporaine affirmée, un seul accent bleu franc.
- « Réserver une table » toujours à portée ; apparitions discrètes au défilement.
- Exclus : rétro, cadres, dégradés, effet de verre.
- Aucun logo ni charte existants.

## Evidence on Hand

- Informations fictives : 12 rue de l'Exemple, 75000 Paris ; 01 99 00 12 34 ; horaires ci-dessus.
- La carte, inventée pour le projet : `lib/menu.ts`.
- Huit photos d'illustration (`public/photos/`, sources et licence dans `sources.md`) ; aucune ne montre Chez Lina.
- Aucun avis, témoignage, article de presse, récompense, photo réelle ni histoire du restaurant : ne rien en fabriquer.

## Product Principles

1. Le client d'abord : réserver doit être court et clair sur un téléphone, sans compte.
2. Dire la vérité sur l'état : confirmé, complet, e-mail non parti, connexion perdue, avec toujours une issue (autre créneau, appel).
3. Ne jamais perdre la saisie ni dépasser la capacité, y compris pour le personnel.
4. En plein service, le personnel lit et agit d'un coup d'œil.
5. Ne rien affirmer sur le restaurant qui n'ait été décidé.

## Accessibility & Inclusion

WCAG 2.2 niveau AA : contrastes, navigation au clavier, champs étiquetés notamment.
