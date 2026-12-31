---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Accueil (/)

Scope: la page `/`. Mode: persuade. Audience: l'habitué pressé et celui qui découvre, à égalité.
Job: réserver une table, ou avoir envie de le faire. Proof: la salle, les plats, la carte, les horaires. Aucun avis, note ou presse.
Constraints: photos de `public/photos/`; un seul accent bleu; ni rétro, ni cadres, ni dégradés, ni verre; français; carte et prix fictifs.
Open decisions: `/reserver` n'existe pas encore; la barre y envoie `date`, `time`, `partySize`.

## Direction contract

- **THESIS:** La table du soir occupe tout l'écran et se réserve dessus. Refuse l'accueil de bistrot nostalgique (crème, serif, ardoise) et le bouton « Réserver » qui renvoie ailleurs.
- **OWN-WORLD:** Photos sombres et chaudes à fond perdu, blanc pur, encre presque noire, un bleu franc réservé à l'action puis étendu à tout le champ final. Mona Sans seule, large et grasse en titre. Angles nets, aucun contour décoratif, aucune ombre.
- **STORY:** On voit la table, on comprend qu'on peut la réserver, on choisit personnes, jour et heure. Plus bas: la salle, la carte et ses plats, la cuisine, puis horaires, adresse, téléphone et la même action.
- **FIRST VIEWPORT:** `salle-banquette.jpg` en 100svh. « Chez Lina » en haut à gauche. « Réservez / votre table / en ligne » en trois lignes très grandes, à gauche, la lampe libre à droite. Une ligne: « Bistrot de quartier à Paris, du mardi au samedi ». Barre blanche pleine largeur en bas: jour, personnes, heure, bouton bleu « Réserver une table ».
- **FORM:** seed: none (pinned) « la photo du soir de la table dressée, en plein écran, « Réservez votre table en ligne » en très grand dessus, « Chez Lina » dans l'en-tête, une typographie contemporaine affirmée, un seul accent bleu franc […] une barre de réservation sur la photo (personnes, jour, heure), un bouton collant sur téléphone ; apparitions discrètes au défilement ; ni rétro, ni cadres, ni dégradés, ni verre »
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
