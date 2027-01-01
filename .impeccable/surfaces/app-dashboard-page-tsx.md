---
version: 1
slug: "app-dashboard-page-tsx"
primary_target: "app/(fr)/dashboard/page.tsx"
related_targets: ["app/(fr)/login/page.tsx","app/(fr)/dashboard/creneaux/page.tsx"]
---

# Espace équipe (/login, /dashboard, /dashboard/creneaux)

Scope: les trois pages de l'équipe. Mode: operate. Audience: l'équipe en salle, debout, téléphone en main.
Job: voir le remplissage de chaque créneau, puis marquer les arrivées, noter une réservation par téléphone, régler les capacités.
Constraints: API et base inchangées; ni trop chargé, ni trop loin du site (réponses du 31 décembre 2026); formes arrondies de l'espace équipe; rafraîchissement en 5 s au plus.
Open decisions: l'API n'empêche pas encore le dépassement de capacité; seul l'écran le vérifie.

## Direction contract

- **THESIS:** Un service à la fois. Quatre créneaux et leurs jauges tiennent sur l'écran d'un téléphone, et chacun se déplie sur place. Refuse la grille de cartes et de chiffres clés du tableau de bord habituel.
- **OWN-WORLD:** Blanc, encre, gris clair; bleu franc pour l'action seule. Mona Sans large et grasse pour « Chez Lina », les titres et les heures. Jauges encre, filets fins, aucune carte, aucune ombre. Une photo du site à la connexion seulement.
- **STORY:** On arrive sur le service en cours, on lit où il reste de la place, on ouvre un créneau, on marque Arrivé ou Absent.
- **FIRST VIEWPORT:** Téléphone: « Chez Lina » et Menu; « Service du jour » et la date; sélecteur Midi / Soir avec les couverts; quatre lignes heure, couverts, jauge, toutes repliées; « Ajouter une réservation » collé en bas, bleu, pleine largeur. Dès 1024px, midi et soir côte à côte.
- **FORM:** « Midi ou soir », position 2 de la liste. seed:c0793c6984bd96dd
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
