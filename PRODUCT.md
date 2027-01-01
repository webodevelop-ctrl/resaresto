# Product

<!-- impeccable:product-schema 1 -->

`SPEC.md` fait foi pour les pages, les règles de réservation, les données et l'API. Ce fichier garde la vérité produit utile au design.

## Platform

web

## Users

- **Client**, sans compte. Deux situations comptent à égalité :
  - il connaît déjà l'adresse, ou l'a reçue d'un proche, et veut une table en quelques gestes, souvent sur son téléphone ;
  - il découvre Chez Lina et doit avoir envie de venir avant de réserver.
- **Membre de l'équipe**, connecté. Il suit le service du jour, marque les arrivées et les absences, ajoute les réservations prises par téléphone et règle la capacité des créneaux. Tous les membres ont les mêmes droits.

## Product Purpose

Le site présente Chez Lina, permet de réserver et d'annuler en ligne sans compte, et donne à l'équipe une vue à jour du service.

C'est réussi quand un client réserve depuis son téléphone et reçoit sa confirmation par e-mail, quand l'équipe voit la réservation arriver sans recharger la page, et quand un créneau ne dépasse jamais sa capacité.

## Positioning

Un bistrot de quartier parisien : des classiques français, des habitués, une adresse simple où l'on revient.

## Operating Context

- Un seul restaurant, ouvert du mardi au samedi, midi et soir, avec 8 créneaux d'arrivée.
- La réservation est confirmée aussitôt, à l'écran et par e-mail. L'e-mail contient le lien d'annulation.
- Au-delà de 8 personnes, le client est invité à appeler ; l'accueil le mène à `/privatiser`, qui donne le numéro.
- Pendant le service, l'équipe garde `/dashboard` ouvert ; plusieurs écrans peuvent l'être en même temps.

## Capabilities and Constraints

- Pages : `/`, `/reserver`, `/reservation/[token]`, `/login`, `/dashboard`, `/dashboard/creneaux`.
- Next.js (App Router), TypeScript, Tailwind, shadcn/ui.
- Interface et e-mails en français ; le site public existe aussi en anglais, sous `/en` (l'accueil pour l'instant).
- La carte est fixe, écrite dans le code : l'équipe ne la modifie pas depuis le site.
- Termes : « créneau », « couverts », « service du jour » ; statuts « prévu », « arrivé », « absent », « annulé ».
- Hors périmètre : paiement ou acompte, compte client, plan de salle, SMS, e-mails et espace équipe en anglais.
- Décisions ouvertes : les hypothèses de la section 9 de `SPEC.md`, les mentions légales et la durée de conservation des données des clients.

## Brand Commitments

- Nom : **Chez Lina**. Le produit s'appelle RésaResto dans le dépôt ; le client ne voit que « Chez Lina ».
- Aucun logo ni autre élément d'identité existant.

## Evidence on Hand

Le restaurant est fictif : ni logo, ni élément réel.

- Photos libres de droits : `public/photos/`, auteurs et licences dans `public/photos/sources.md`. Elles ne montrent pas Chez Lina.
- Carte et prix fictifs : `lib/menu.ts`.
- Coordonnées fictives, à utiliser telles quelles : 12 rue de l'Exemple, 75000 Paris, 01 99 00 12 34.
- À ne pas inventer : avis de clients, notes, articles de presse, récompenses, labels, chiffres de fréquentation.

## Product Principles

1. **Réserver reste à portée de main.** L'habitué pressé ne traverse pas la présentation pour trouver une table.
2. **Donner envie avec le lieu et la carte**, jamais avec des preuves inventées.
3. **La simplicité d'une adresse de quartier.** Des mots simples, peu d'étapes, aucun compte à créer.
4. **Dire la vérité sur les places.** Un créneau complet se voit, et un refus explique quoi faire sans effacer la saisie.
5. **En service, l'information d'abord.** L'espace équipe se lit d'un coup d'œil.

## Accessibility & Inclusion

Aucune norme n'a été fixée. Exigence connue : le site doit être aussi soigné sur téléphone que sur ordinateur.
