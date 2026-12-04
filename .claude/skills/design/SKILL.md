---
name: design
description: Règles visuelles de Chez Lina (jetons, typographie, photos, mise en page, composants, états, vérification par capture). À utiliser dès qu'on crée ou modifie une page, un composant ou un style de l'interface (app/, globals.css), ou qu'on ajoute une photo.
---

# Design de Chez Lina

La direction : « La salle le soir, puis l'air blanc ». Une grande photo sombre et chaude, puis du blanc très aéré, une encre presque noire et un seul bleu franc. La couleur vient des photos.

`DESIGN.md` décrit cette direction, relevée sur l'accueil `app/page.tsx`, qui sert d'exemple. L'espace personnel, la réservation et le lien d'annulation y sont décrits. Si une décision change, mets à jour `DESIGN.md` et ce fichier ensemble.

## 1. Jetons

| Jeton | Valeur | Dans le code | Usage |
|---|---|---|---|
| bleu franc | `oklch(0.49 0.25 264)` | `primary`, `ring` | actions, bloc final, focus, sélection |
| bleu appuyé | `oklch(0.4 0.23 264)` | `hover:bg-[oklch(0.4_0.23_264)]` | survol du bouton bleu |
| bleu pâle | `oklch(0.94 0.03 264)` | `hover:bg-[oklch(0.94_0.03_264)]` | survol du bouton blanc sur bleu |
| blanc | `oklch(1 0 0)` | `background`, `primary-foreground` | fond ; texte sur photo et sur bleu |
| encre | `oklch(0.17 0.015 265)` | `foreground` | titres, texte, liens |
| encre douce | `oklch(0.43 0.02 265)` | `muted-foreground` | texte secondaire |
| voile | noir à 55 % | `bg-black/55`, sur fond `bg-black` | sous tout texte blanc posé sur une photo |

- Le bleu ne sert qu'aux actions (focus et sélection compris) et au bloc final. Jamais à un titre, un prix, un lien de texte ou un ornement.
- Aucune autre couleur d'accent.
- Angles droits (0px) partout. N'utilise pas `--radius`, `rounded-*`, `sidebar`, `chart` ni `.dark` : restes du squelette shadcn. Un composant shadcn ajouté doit être ramené à ces règles (angles, ombres, bordures décoratives).
- Surfaces plates : ni ombre, ni dégradé, ni flou, ni effet de verre, ni ornement rétro. Une surface se distingue par sa couleur pleine.

## 2. Typographie

Une seule famille, Schibsted Grotesk (`app/fonts/`, servie localement, 400 à 900). La hiérarchie vient de la taille et de la graisse. Casse normale.

| Rôle | Graisse | Taille | Interligne | Interlettrage |
|---|---|---|---|---|
| Nom d'ouverture, portrait | 900 | `calc((100vw - 2.5rem) / 2.4)`, deux lignes | 0.82 | -0.04em |
| Nom d'ouverture, paysage | 900 | `min(calc((100vw - 6rem) / 4.6), 42svh)`, une ligne | 0.82 | -0.04em |
| Titre de section | 900 | `clamp(3rem, 9vw, 7.5rem)` | 0.92 | -0.04em |
| Accroche (18ch au plus) | 800 | `clamp(2.25rem, 5.6vw, 5rem)` | 1.02 | -0.035em |
| Nom de plat | 500 | `clamp(1.375rem, 2.4vw, 2rem)` | 1.25 | -0.02em |
| Intertitre | 800 | 1.5rem | 2rem | -0.02em sur la carte, 0 dans les infos |
| Introduction (44ch au plus) | 400 | 1.25rem | 1.625 | 0 |
| Texte courant | 400 | 1rem (horaires et prix : 1.125rem) | 1.5 | 0 |
| Libellé de bouton | 800 | 1rem, 1.125rem, 1.25rem selon le bouton | | 0 |
| Navigation | 500 | 1rem | 1.5 | 0 |

- Nom dans l'en-tête : 900, 1.25rem, -0.03em. Jours et adresse : 500, 1.5rem. Téléphone en grand : 900, `clamp(2rem, 3.4vw, 3rem)`, -0.03em.
- La taille du nom d'ouverture est réservée à « Chez Lina ».
- Prix, heures et téléphones mis en avant : chiffres tabulaires (`tabular-nums`).
- `h1` à `h3` en `text-wrap: balance`, `p` en `text-wrap: pretty` (déjà dans `globals.css`).
- Longueurs de ligne bornées en `ch`.

## 3. Photos

- Sans cadre, bordure, arrondi ni légende ; recadrées en couverture (`object-cover`). À bord perdu quand la composition le permet.
- Proportions : 3/4, 4/5, 1/1, 3/2, 4/3, et 21/9 pour la bande panoramique. L'ouverture, elle, remplit sa section.
- Elles alternent gauche et droite avec le texte. La liste des plats est toujours accompagnée d'une photo.
- Texte sur photo : blanc, toujours sur le voile uni.
- `next/image`, avec un `sizes` adapté à la largeur affichée et un `alt` en français qui dit ce qu'on voit (`alt=""` pour la photo décorative d'ouverture). Ajuste le cadrage (`object-position`) pour que le sujet survive en portrait.
- Elles sont d'illustration : aucune ne montre Chez Lina. Ne les présente pas comme sa salle, sa cuisine ou ses plats, et garde la mention « Photos d'illustration » sur l'accueil.
- Une nouvelle photo : dans `public/photos/`, avec origine, auteur et licence dans `sources.md`.

## 4. Mise en page

Sections pleine largeur, sans conteneur à largeur maximale. Gouttière : 20px, 32px dès 640px, 48px dès 1024px (`px-5 sm:px-8 lg:px-12`).

Rythme vertical : 112px entre les grandes parties, 192px dès 768px ; 64px entre un titre de section et son contenu, 96px dès 768px. Bloc final : 96px puis 160px de marge intérieure. Pied de page : 48px.

### Grand écran

- Grille asymétrique de 12 colonnes dès 1024px : 7 + 4 avec une colonne vide, ou 5 + 6. Ou deux moitiés sans espace entre elles, la photo au bord et le texte en retrait de 12 %.
- Informations pratiques sur trois colonnes.
- Dès 768px : en-tête de 80px collé en haut, avec le bouton de réservation. Pas de barre en bas.
- Dans la carte, 80px entre les groupes, 96px dès 768px.
- En-tête : nom à gauche, liens à droite, écart de 36px dès 768px. Le téléphone n'y apparaît que dès 1024px.
- Ouverture : `100svh - 5rem` de haut.

### Téléphone (moins de 768px)

- En-tête de 64px collé en haut, écart de 20px entre les liens.
- Barre blanche fixée en bas (`components/ActionBar.tsx`) : « Réserver une table » et « Appeler », marge de sécurité `env(safe-area-inset-bottom)`. La page réserve sa hauteur en bas.
- Les boutons de réservation de l'en-tête et de l'ouverture sont masqués. La barre s'efface quand le bouton du bloc final est à l'écran : un seul « Réserver une table » visible.
- Ouverture : `100svh - 9rem` de haut, au moins 17rem ; le nom sur deux lignes en portrait.
- Colonnes empilées. Exception : deux photos de tailles inégales, décalées en hauteur, restent côte à côte.
- Aucun défilement horizontal à 360px de large.

Le défilement réserve 4rem en haut et 6rem en bas sur téléphone, 5rem en haut dès 768px (`scroll-padding-block`) : ni le focus ni une ancre ne passent sous les barres.

## 5. Composants

- **Bouton principal** : rectangle bleu franc, texte blanc, 800, contenu centré. En-tête : 48px de haut, 28px de côté. Ouverture : 56px, 36px, 1.125rem. Barre mobile : 56px, place restante, 1rem puis 1.125rem dès 380px.
- **Appeler** (barre mobile) : aplat d'encre à 10 %, texte encre 800, 56px, icône dès 360px.
- **Bouton inverse** : sur le bleu seulement. Blanc, texte bleu, 64px de haut, 40px de côté, 1.25rem.
- Le bouton de réservation dit toujours « Réserver une table ».
- **Lien de navigation** : encre, 500, cible d'au moins 44px, souligné au survol seulement (décalage 4px). Téléphone en grand : de même, décalage 8px.
- **Lien dans le texte** : encre, toujours souligné (décalage 4px).
- **Liste de la carte** : nom du plat à gauche, prix plus petit à droite, alignés sur la ligne de base. Ni filet ni points de conduite. 28px entre les lignes, 32px sous l'intertitre.
- **Ouverture** : photo plein cadre, voile, nom en blanc en bas d'un bord à l'autre, puis une phrase en 500, les jours et la rue, et, dès 768px, le bouton à droite.
- **Bloc final** : aplat bleu pleine largeur, titre (11ch au plus), une phrase à 1.25rem, bouton inverse, alignés à gauche ; sur téléphone, un lien d'appel souligné en blanc dessous.
- Aucune carte ni rangée de cartes, aucun héros coupé en deux : le contenu est posé sur le blanc et séparé par le vide.

## 6. États

- **Survol** : bouton bleu vers bleu appuyé, bouton blanc vers bleu pâle, en transition de couleur seule. Liens : soulignement.
- **Focus clavier** : contour de 3px décalé de 3px, jamais supprimé. Bleu sur blanc ; blanc sur la photo voilée et sur le bleu (`focus-visible:outline-white`).
- **Sélection de texte** : fond bleu, texte blanc ; l'inverse sur le bleu (classe `on-blue`).
- **Lien d'évitement** « Aller au contenu » : invisible, puis affiché sur fond blanc au focus.
- **Inversion** : sur le bleu, texte, bouton, focus et sélection s'inversent tous.
- **Apparitions** : à l'ouverture, `.rise` (le nom monte de 0.12em en fondu, 1s, `cubic-bezier(0.16, 1, 0.3, 1)`) ; au défilement, `.reveal`, sur les photos seulement, jamais le texte (montée de 2rem en fondu sur les 14 premiers rem d'entrée à l'écran).
- **Mouvement réduit** : aucune animation ni défilement doux. Le contenu reste visible sans animation, y compris sans prise en charge des chronologies de défilement.
- **Accessibilité** : WCAG 2.2 AA, cibles d'au moins 44px.

### Espace personnel (décidé : bleu et encre)

- **Boutons** : principal en bleu plein ; secondaire en aplat d'encre à 10 % (`bg-foreground/10`, 20 % au survol), texte encre 800. 48px de haut au moins, angles droits. Désactivé : 50 % d'opacité. Aucun bouton rouge.
- **Champs** : libellé au-dessus (500), 48px de haut, texte 1rem, bordure de 1px en encre douce (fonctionnelle, pas décorative).
- **Erreur** : texte à l'encre précédé d'une icône, annoncée (`role="alert"`). Aucune couleur en plus.
- **Résultat d'une action** : barre en aplat gris clair (`bg-muted`) fixée en bas, avec un bouton pour la fermer. Elle ne décale pas la liste.
- **Jauge** : remplissage à l'encre sur encre à 15 %. « Complet » et « Fermé » en 800 ; de même dans le choix d'un créneau, qui est alors désactivé.
- **Annulation** : confirmation sur place, à la place des boutons (« Oui, annuler », « Garder »). Une réservation arrivée ou absente propose « Remettre en confirmée ».
- **Chargement** : blocs gris à la place du contenu. **Connexion perdue** : bandeau encre à texte blanc, collé en haut ; la liste reste affichée.
- **Capacités** : barre d'enregistrement collée en bas, aplat gris clair. Une valeur modifiée est grasse sur fond gris ; sur téléphone, un jour à la fois.
- **Mise en page** : titres à taille fixe (1.875rem, 3rem dès 768px), contenu borné à 72rem, midi et soir côte à côte dès 1024px. Ni photo, ni apparition animée.

### Réservation (décidé : une seule page)

- En-tête : nom et téléphone seuls. Ni barre mobile, ni photo, ni animation. Titre à gauche et formulaire à droite dès 1024px.
- Personnes et créneaux : tuiles de 56px, quatre par rangée, aplat d'encre à 10 %, bleu plein si choisies ; « Complet » désactivé, sans fond.
- Champs, boutons et erreurs comme dans l'espace personnel ; focus sur l'élément en cause.
- Récapitulatif à la même adresse, à la place du formulaire, sur blanc. L'e-mail non parti y est dit en une phrase à l'encre, avec le téléphone.

La page du lien d'annulation (`/reservation/[token]`, décidé) reprend le récapitulatif ; l'annulation se confirme sur place (« Oui, annuler », « Garder »). Annulée, plus annulable ou introuvable : une phrase, le téléphone, le retour à l'accueil.

## 7. Vérification par capture (obligatoire)

Toute page modifiée se vérifie par une capture, en grand écran et sur téléphone, et les écarts sont corrigés. La tâche n'est pas finie avant. Cela vaut aussi pour un changement de style ou de composant partagé : capture chaque page qu'il touche.

1. Lance `npm run dev` (port 3000) s'il ne tourne pas déjà.
2. Avec Playwright, capture la page entière en 1440 × 900 puis en 390 × 844. Active le mouvement réduit (`reducedMotion: "reduce"`), sinon les blocs `.reveal` peuvent sortir invisibles, et fais défiler jusqu'en bas avant la capture pour charger les photos.
3. Capture aussi le premier écran (sans page entière) aux deux tailles : ouverture, en-tête, barre mobile.
4. Ouvre les images et regarde-les. Compare avec les règles ci-dessus.
5. À 360px de large, vérifie qu'il n'y a pas de défilement horizontal.
6. Corrige les écarts, puis refais les captures jusqu'à ce qu'il n'en reste pas.
7. Dans ton compte rendu, indique les captures faites et les écarts corrigés ou restants. Si une capture est impossible, dis-le : n'annonce pas la page comme vérifiée.

Les captures sont des fichiers de travail : ne les versionne pas.
