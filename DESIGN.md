---
name: Chez Lina
description: La salle le soir en grand, puis de l'air blanc, une encre presque noire et un seul bleu franc.
colors:
  bleu-franc: "oklch(0.49 0.25 264)"
  bleu-appuye: "oklch(0.4 0.23 264)"
  bleu-pale: "oklch(0.94 0.03 264)"
  blanc: "oklch(1 0 0)"
  encre: "oklch(0.17 0.015 265)"
  encre-douce: "oklch(0.43 0.02 265)"
  voile: "rgb(0 0 0 / 0.55)"
typography:
  display:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "calc((100vw - 2.5rem) / 2.4)"
    fontWeight: 900
    lineHeight: 0.82
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3rem, 9vw, 7.5rem)"
    fontWeight: 900
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  statement:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5.6vw, 5rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  item:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 2.4vw, 2rem)"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: "2rem"
  body-large:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 800
    lineHeight: 1.5
  nav:
    fontFamily: "Schibsted Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  none: "0px"
spacing:
  gutter-mobile: "20px"
  gutter-sm: "32px"
  gutter-lg: "48px"
  heading-gap: "64px"
  heading-gap-md: "96px"
  section: "112px"
  section-md: "192px"
components:
  button-primary:
    backgroundColor: "{colors.bleu-franc}"
    textColor: "{colors.blanc}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 28px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.bleu-appuye}"
  button-primary-large:
    backgroundColor: "{colors.bleu-franc}"
    textColor: "{colors.blanc}"
    rounded: "{rounded.none}"
    padding: "0 36px"
    height: "56px"
  button-inverse:
    backgroundColor: "{colors.blanc}"
    textColor: "{colors.bleu-franc}"
    rounded: "{rounded.none}"
    padding: "0 40px"
    height: "64px"
  button-inverse-hover:
    backgroundColor: "{colors.bleu-pale}"
  nav-link:
    textColor: "{colors.encre}"
    typography: "{typography.nav}"
    height: "44px"
  closing-block:
    backgroundColor: "{colors.bleu-franc}"
    textColor: "{colors.blanc}"
    rounded: "{rounded.none}"
---

# Design System: Chez Lina

## Overview

**Creative North Star: "La salle le soir, puis l'air blanc"**

Une grande photo de salle, sombre et chaude, ouvre la page, avec le nom du restaurant d'un bord à l'autre. Ensuite tout est blanc, très aéré, écrit dans une encre presque noire. La couleur vient des photos ; l'interface n'ajoute qu'un bleu franc, réservé à ce sur quoi on agit et au bloc final.

La typographie porte la hiérarchie à elle seule : une seule famille, de 400 à 900, avec de grands écarts de taille et un interlettrage resserré sur les grands corps. Les angles sont droits, les photos n'ont pas de cadre, les surfaces sont plates.

Ce système exclut le rétro, les cadres, les dégradés et l'effet de verre, ainsi que le héros coupé en deux et la rangée de cartes.

Il est relevé sur l'accueil `/` et sur l'espace personnel (`/login`, `/dashboard`, `/dashboard/creneaux`), décrit à part plus bas : même famille, en plus sobre. La réservation (`/reserver`) et la page du lien d'annulation (`/reservation/[token]`) sont décrites à part elles aussi.

**Key Characteristics:**

- Blanc, encre presque noire, un seul bleu franc.
- Schibsted Grotesk seule, du corps courant au nom plein cadre.
- Angles droits, aucune ombre, aucune bordure décorative.
- Photos sans cadre, souvent à bord perdu, en alternance gauche et droite.
- Beaucoup de vide entre les sections.
- Apparitions discrètes, coupées quand le mouvement est réduit.

## Colors

Une palette presque achromatique, tenue par un unique bleu saturé.

### Primary

- **Bleu franc** (`bleu-franc`) : boutons de réservation, fond du bloc final, anneau de focus, sélection de texte.
- **Bleu appuyé** (`bleu-appuye`) : survol du bouton bleu.
- **Bleu pâle** (`bleu-pale`) : survol du bouton blanc posé sur le bleu.

### Neutral

- **Blanc** (`blanc`) : fond de page, en-tête, barre de réservation mobile ; texte sur la photo d'ouverture et sur le bleu.
- **Encre** (`encre`) : titres, texte, liens.
- **Encre douce** (`encre-douce`) : texte secondaire (paragraphe d'introduction, jours de fermeture, mention de pied de page).
- **Voile** (`voile`) : aplat noir uni sur la photo d'ouverture, sur fond noir de repli, pour garder le contraste du texte blanc.

### Named Rules

**La règle du bleu.** Le bleu ne sert qu'aux actions et au bloc final. Les états d'interaction (focus, sélection) en font partie. Il ne colore ni titre, ni prix, ni lien de texte, ni ornement.

**La règle de l'inversion.** Sur le bleu, tout s'inverse : texte blanc, bouton blanc à libellé bleu, anneau de focus blanc, sélection blanche à texte bleu. Sur la photo voilée, le focus du bouton est blanc aussi.

## Typography

**Display Font:** Schibsted Grotesk (repli `ui-sans-serif, system-ui, sans-serif`)
**Body Font:** la même

**Character:** une grotesque contemporaine et affirmée, servie localement (fichier variable latin, 400 à 900). Le contraste vient de la graisse et de la taille, jamais d'une seconde famille.

### Hierarchy

- **Display** (900, 0.82) : le nom sur la photo d'ouverture, et lui seul. En portrait il tient sur deux lignes à la taille du jeton ; en paysage il tient sur une ligne, à `min(calc((100vw - 6rem) / 4.6), 42svh)`.
- **Headline** (900, `clamp(3rem, 9vw, 7.5rem)`, 0.92) : titres de section et titre du bloc final.
- **Statement** (800, `clamp(2.25rem, 5.6vw, 5rem)`, 1.02) : l'accroche après l'ouverture, limitée à 18ch.
- **Item** (500, `clamp(1.375rem, 2.4vw, 2rem)`, 1.25) : noms des plats.
- **Title** (800, 1.5rem) : intertitres. Ceux de la carte sont resserrés à -0.02em, ceux des informations pratiques ne le sont pas.
- **Body large** (400, 1.25rem, 1.625) : paragraphe d'introduction, 44ch au plus. Les phrases courtes à 1.25rem gardent l'interligne par défaut.
- **Body** (400, 1rem, 1.5) : pied de page et texte courant. Horaires et prix montent à 1.125rem.
- **Label** (800, 1rem) : libellé des boutons, en casse normale ; 1.125rem et 1.25rem sur les grands boutons.
- **Nav** (500, 1rem) : liens d'en-tête.

Les informations pratiques (jours, adresse) sont en 1.5rem, graisse 500. Le téléphone est mis en grand (900, `clamp(2rem, 3.4vw, 3rem)`, -0.03em). Le nom dans l'en-tête est en 1.25rem, 900, -0.03em.

### Named Rules

**La règle des chiffres alignés.** Prix, heures et numéros de téléphone mis en avant utilisent les chiffres tabulaires.

**La règle de l'équilibre.** Les titres `h1` à `h3` sont équilibrés (`text-wrap: balance`), les paragraphes évitent les veuves (`text-wrap: pretty`).

## Layout

Une page en sections pleine largeur, sans conteneur à largeur maximale. La gouttière latérale suit l'écran : `gutter-mobile`, puis `gutter-sm` à partir de 640px, puis `gutter-lg` à partir de 1024px. Les longueurs de ligne sont bornées en `ch`.

La grille est asymétrique, sur 12 colonnes à partir de 1024px (7 puis 4 avec une colonne vide, ou 5 puis 6), parfois en deux moitiés sans gouttière, la photo touchant le bord et le texte en retrait de 12 %. Photo et texte alternent de côté. Les informations pratiques sont sur trois colonnes. Deux photos de tailles inégales, décalées en hauteur, restent côte à côte même sur téléphone.

Le rythme vertical est large : `section` puis `section-md` à partir de 768px entre les grandes parties ; `heading-gap` puis `heading-gap-md` entre un titre de section et son contenu. Le bloc final prend 96px puis 160px de marge intérieure, le pied de page 48px.

À l'intérieur de la carte, les groupes sont plus serrés : 80px, puis 96px à partir de 768px.

L'ouverture occupe la hauteur de l'écran moins les barres (`100svh - 9rem` sur téléphone, `100svh - 5rem` à partir de 768px, au moins 17rem).

**Réservation et appel à portée.** L'en-tête reste collé en haut à toutes les largeurs (64px, 80px à partir de 768px, où il porte le bouton). En dessous de 768px, une barre blanche fixée en bas porte « Réserver une table » et « Appeler », avec la marge de sécurité de l'appareil. Les boutons de l'en-tête et du héros sont alors masqués ; quand le bouton du bloc final est à l'écran, la barre s'efface, pour qu'un seul bouton de réservation soit visible. Le défilement réserve 4rem en haut et 6rem en bas sur téléphone, 5rem en haut au-delà.

## Elevation & Depth

Le système est plat. Il n'y a aucune ombre. L'en-tête collé et la barre mobile sont des aplats blancs opaques, sans ombre ni filet. La profondeur vient des photos, du voile uni de l'ouverture et du passage du blanc à l'aplat bleu.

### Named Rules

**La règle de l'aplat.** Une surface se distingue par sa couleur pleine, jamais par une ombre, un flou ou un dégradé.

## Shapes

Angles droits partout (`none`) : boutons, photos, blocs, barres. Les photos sont rectangulaires, sans cadre, bordure ni légende, recadrées en couverture dans des proportions franches : 3/4, 4/5, 1/1, 3/2, 4/3 et 21/9 pour la bande panoramique.

La variable `--radius` héritée du squelette shadcn vaut encore `0.625rem` et la page ne l'utilise pas : elle ne fait pas partie de ce système.

## Components

### Buttons

Des rectangles pleins, francs, au libellé gras.

- **Shape:** angles droits, contenu centré, hauteur minimale fixée.
- **Primary:** bleu franc à texte blanc. En-tête : 48px de haut, 28px de côté. Héros : 56px, 36px, texte 1.125rem. Barre mobile : 56px, prend la place restante, 1rem puis 1.125rem dès 380px.
- **Appeler (barre mobile) :** secondaire, aplat d'encre à 10 %, texte encre 800, 56px, icône de téléphone à partir de 360px.
- **Inverse:** sur le bloc bleu uniquement, blanc à texte bleu, 64px de haut, 40px de côté, 1.25rem.
- **Hover / Focus:** le fond passe au bleu appuyé (ou au bleu pâle pour l'inverse) en transition de couleur seule. Focus : contour de 3px décalé de 3px, bleu sur blanc, blanc sur la photo et sur le bleu.
- **Libellé:** la réservation porte partout le même, « Réserver une table ».

### Links

- **Navigation:** encre, graisse 500, cible d'au moins 44px, soulignement au survol seulement (décalage 4px). Le téléphone en grand suit la même logique avec un décalage de 8px.
- **Dans le texte:** encre, souligné en permanence (décalage 4px).

### Cards / Containers

Aucune carte. Les contenus sont posés directement sur le blanc et séparés par le vide.

### Navigation

Le nom à gauche (900), les liens à droite, sur fond blanc sans filet. Écart de 20px, puis 36px à partir de 768px. Le téléphone n'apparaît dans l'en-tête qu'à partir de 1024px ; sur téléphone, il est dans la barre du bas. Un lien « Aller au contenu » devient visible au focus clavier, sur fond blanc.

### Menu list (signature)

Une liste sans filet ni points de conduite : nom du plat en grand à gauche, prix plus petit à droite, alignés sur la ligne de base, 28px entre les lignes, 32px sous l'intertitre. La liste est toujours accompagnée d'une photo.

### Opening (signature)

Photo plein cadre, voile uni, nom en blanc posé en bas d'un bord à l'autre, puis une phrase en 500, les jours d'ouverture et la rue, et, à partir de 768px, le bouton à droite.

### Closing block (signature)

Un aplat bleu pleine largeur : grand titre limité à 11ch, une phrase à 1.25rem, le bouton inverse, tous alignés à gauche. Sur téléphone, un lien d'appel souligné en blanc suit le bouton.

### Motion

- **Entrée:** le nom monte de 0.12em en fondu sur 1s, `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Défilement:** les photos seules (jamais le texte) montent de 2rem en fondu, liés à la position de défilement sur les 14 premiers rem d'entrée à l'écran.
- **Repli:** le contenu reste visible sans animation si le mouvement est réduit ; sans prise en charge des chronologies de défilement, les apparitions au défilement sont absentes. Le défilement doux vers les ancres est désactivé en mouvement réduit.

### Page introuvable

Fond blanc, nom du restaurant, grand titre « Page introuvable », une phrase, le téléphone en grand et un bouton bleu « Retour à l'accueil ».

## Espace personnel

- **Boutons** : principal en bleu plein ; secondaire en aplat d'encre à 10 % (`bg-foreground/10`, 20 % au survol), texte encre 800. 48px de haut au moins, angles droits. Désactivé : 50 % d'opacité. Aucun bouton rouge.
- **Champs** : libellé au-dessus (500), 48px de haut, texte 1rem, bordure de 1px en encre douce (fonctionnelle, pas décorative).
- **Erreur** : texte à l'encre précédé d'une icône, annoncée (`role="alert"`). Aucune couleur en plus.
- **Résultat d'une action** : barre en aplat gris clair (`bg-muted`) fixée en bas, avec un bouton pour la fermer. Elle ne décale pas la liste.
- **Jauge** : remplissage à l'encre sur encre à 15 %. « Complet » et « Fermé » en 800 ; de même dans le choix d'un créneau, qui est alors désactivé.
- **Annulation** : confirmation sur place, à la place des boutons (« Oui, annuler », « Garder »). Une réservation arrivée ou absente propose « Remettre en confirmée ».
- **Chargement** : blocs gris à la place du contenu. **Connexion perdue** : bandeau encre à texte blanc, collé en haut ; la liste reste affichée.
- **Capacités** : barre d'enregistrement collée en bas, aplat gris clair. Une valeur modifiée est grasse sur fond gris ; sur téléphone, un jour à la fois.
- **Mise en page** : titres à taille fixe (1.875rem, 3rem dès 768px), contenu borné à 72rem, midi et soir côte à côte dès 1024px. Ni photo, ni apparition animée.

## Réservation

Décidé : une seule page, remplie de haut en bas.

- **En-tête** : collé en haut, le nom (retour à l'accueil) et le téléphone, à toutes les largeurs. Ni bouton de réservation ni barre mobile.
- **Mise en page** : titre « Réserver une table » (`clamp(3rem, 7vw, 6rem)`, 11ch au plus) ; à partir de 1024px, titre sur 5 colonnes et formulaire sur 6. Ni photo ni animation. Intertitres en 1.5rem, 800.
- **Choix** (personnes, créneau) : tuiles de 56px au moins, quatre par rangée, en aplat d'encre à 10 % ; bleu plein quand elles sont choisies. Un créneau sans assez de places est désactivé, sans fond, marqué « Complet ».
- **Champs, boutons, erreurs** : ceux de l'espace personnel. L'erreur d'un créneau s'affiche sous « Créneau », les autres au-dessus du bouton ; le focus va à l'élément en cause.
- **Créneau rempli entre-temps** : message sous « Créneau », saisie conservée, créneaux relus.
- **Chargement** : bloc gris à la place des créneaux ; en cas d'échec, message et « Réessayer ».
- **Récapitulatif** : remplace le formulaire à la même adresse, sur blanc : grand titre « Votre table est réservée » (il reçoit le focus), liste libellé et valeur, une phrase sur l'e-mail et l'annulation avec le téléphone, bouton « Retour à l'accueil ».
- **E-mail non parti** : cette phrase le dit à l'encre, sans couleur ni encadré, et invite à appeler pour annuler.

### Lien d'annulation

Décidé : la présentation du récapitulatif (en-tête, grand titre, liste libellé et valeur).

- « Votre réservation », puis le bouton bleu « Annuler la réservation ».
- La confirmation se fait sur place : « Oui, annuler » et « Garder ».
- Annulée (« Réservation annulée »), plus annulable ou introuvable : une phrase, le téléphone, « Retour à l'accueil ».

## Do's and Don'ts

### Do:

- **Do** réserver le bleu franc aux actions et au bloc final.
- **Do** garder des angles droits (0px) sur toute surface.
- **Do** poser les photos sans cadre, à bord perdu quand la composition le permet.
- **Do** hiérarchiser par la taille et la graisse de Schibsted Grotesk.
- **Do** mettre un voile noir uni (55 %) sous tout texte blanc posé sur une photo.
- **Do** inverser texte, bouton et focus sur le fond bleu.
- **Do** garder des cibles d'au moins 44px et un focus visible de 3px.
- **Do** couper les animations quand le mouvement est réduit.

### Don't:

- **Don't** ajouter une seconde couleur d'accent ou une seconde famille de caractères.
- **Don't** utiliser de dégradé, d'effet de verre ni d'ornement rétro.
- **Don't** encadrer les photos ni les contenus.
- **Don't** ajouter d'ombre portée.
- **Don't** couper le héros en deux ni aligner une rangée de cartes.
- **Don't** reprendre les jetons shadcn inutilisés (`sidebar`, `chart`, `.dark`, `--radius`) comme s'ils décrivaient ce système.
