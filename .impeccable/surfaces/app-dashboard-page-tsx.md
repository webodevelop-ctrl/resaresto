---
version: 1
slug: "app-dashboard-page-tsx"
primary_target: "app/dashboard/page.tsx"
related_targets: ["app/login/page.tsx","app/dashboard/creneaux/page.tsx"]
---

# Espace personnel `/login`, `/dashboard`, `/dashboard/creneaux`

Mode : Operate. Public : le personnel, sur téléphone ou tablette, en plein service. Tâche : lire le service d'un coup d'œil, marquer, annuler, saisir une réservation, régler les capacités, ajouter un collègue. Contraintes : SPEC.md §6 ; API et base inchangées. Choix confirmés : service d'abord, formulaire déplié par bouton, équipe repliée ; bleu et encre, sans rouge ; bouton « Remettre en confirmée ».

## Direction contract

THESIS: Le service du jour est la page ; tout le reste se déplie. Pas de tuiles de chiffres, de cartes ni de barre latérale.

OWN-WORLD: Le site en plus sobre : blanc, encre, bleu aux seules actions, Schibsted Grotesk à tailles fixes, angles droits, aplats. Jauges à l'encre, boutons secondaires gris clair, erreurs à l'encre avec icône, connexion perdue en bandeau encre.

STORY: Quel jour, combien de couverts par créneau, qui vient ; on agit et l'écran confirme.

FIRST VIEWPORT: En-tête compact (nom, Service, Créneaux, déconnexion) ; le jour en grand titre, choix de date, « Nouvelle réservation » en bleu ; totaux midi et soir ; premier créneau visible sur téléphone. Grand écran : midi et soir côte à côte.

FORM: Liste par service et par créneau. seed: none (pinned) « même famille que le site, en plus sobre » ; « Service d'abord »

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
