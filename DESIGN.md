---
name: Chez Lina
description: La table du soir en plein écran, une typographie large et grasse, un seul bleu franc pour réserver.
colors:
  bleu-franc: "oklch(0.47 0.27 264)"
  blanc: "oklch(1 0 0)"
  encre: "oklch(0.16 0.012 262)"
  gris-texte: "oklch(0.556 0 0)"
  gris-survol: "oklch(0.97 0 0)"
typography:
  display:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "min(12vw, 20svh)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(3rem, 6.4vw, 6.5rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 112"
  course:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 112"
  title:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.4
  action:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
  label:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  none: "0px"
  lg: "0.625rem"
  xl: "0.875rem"
spacing:
  gutter-mobile: "16px"
  gutter: "40px"
  section-mobile: "80px"
  section: "112px"
components:
  cta-sticky:
    backgroundColor: "{colors.bleu-franc}"
    textColor: "{colors.blanc}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    height: "64px"
  cta-header:
    backgroundColor: "{colors.bleu-franc}"
    textColor: "{colors.blanc}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0 32px"
    height: "72px"
  cta-on-blue:
    backgroundColor: "{colors.blanc}"
    textColor: "{colors.bleu-franc}"
    rounded: "{rounded.none}"
    padding: "0 40px"
    height: "72px"
  booking-field:
    backgroundColor: "{colors.blanc}"
    textColor: "{colors.encre}"
    rounded: "{rounded.none}"
    height: "88px"
  booking-field-hover:
    backgroundColor: "{colors.gris-survol}"
  booking-submit:
    backgroundColor: "{colors.bleu-franc}"
    textColor: "{colors.blanc}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0 32px"
    height: "88px"
---

# Design System: Chez Lina

## Overview

**Creative North Star: "La table du soir"**

On voit la table, et on la réserve dessus. Une photo sombre et chaude remplit l'écran. Le titre, blanc et très grand, se pose directement sur elle. La barre de réservation est là, sans clic de plus.

Le reste est moderne et direct : une seule famille de caractères, large et grasse dans les titres, des angles nets, des aplats de couleur. Les photos apportent la chaleur ; l'interface reste blanche, encre et bleue. Le bleu marque l'action, puis remplit toute la dernière section, où l'on réserve encore.

Ce système est tiré de l'accueil (`/`), la seule page publique construite. `/reserver` et `/reservation/[token]` n'existent pas encore : elles devront le suivre. `/login` et `/dashboard` prennent la police et le bleu par les variables partagées, mais gardent les formes arrondies de shadcn.

**Key Characteristics:**
- Photos à fond perdu, sans marge ni contour.
- Mona Sans seule, en graisse 800 dans les titres.
- Un seul accent, le bleu franc.
- Angles droits, aucune ombre, sur les pages publiques.
- « Réserver une table » toujours à portée.
- Apparitions discrètes au défilement.

## Colors

Du blanc, une encre presque noire et un bleu très saturé ; les couleurs chaudes viennent seulement des photos.

### Primary
- **Bleu franc** (oklch(0.47 0.27 264), `--primary` et `--ring`) : les actions de réservation, le fond de la section `#infos`, la sélection de texte et le focus des champs. Le texte posé dessus est blanc.

### Neutral
- **Blanc** (oklch(1 0 0), `--background`) : le fond des pages, la barre de réservation, l'en-tête après défilement, et le texte sur la photo.
- **Encre** (oklch(0.16 0.012 262), `--foreground`) : le texte courant et le fond du pied de page. Un noir très légèrement bleuté.
- **Gris texte** (oklch(0.556 0 0), `--muted-foreground`) : les détails des plats et les libellés des champs, sur fond blanc.
- **Gris survol** (oklch(0.97 0 0), `--muted`) : le survol des champs de la barre.

Un voile noir uni à 35 % (`bg-black/35`) couvre la photo d'ouverture pour garder le texte lisible.

### Named Rules
**The One Blue Rule.** Le bleu franc est le seul accent. Il dit « réserver » ou il remplit une section entière ; il ne décore jamais un détail.

**The Flat Veil Rule.** Le texte sur une photo est lisible grâce à un voile uni, jamais grâce à un dégradé ou à un flou.

## Typography

**Display Font:** Mona Sans (sans-serif), axe de largeur activé
**Body Font:** Mona Sans (sans-serif)

Une seule famille, chargée par `next/font`. Le contraste vient de la taille, de la graisse et de la largeur. Les titres sont élargis à 112 % à partir de 768px ; sur téléphone, ils restent à 100 % pour tenir en largeur.

### Hierarchy
- **Display** (800, `min(12vw, 20svh)`, interligne 0.95, -0.035em) : le titre d'ouverture, en trois lignes. Sur téléphone : `min(17.5vw, 13svh)`.
- **Headline** (800, `clamp(3rem, 6.4vw, 6.5rem)`, mêmes réglages) : les titres de section. La taille suit le texte : « La carte » monte à `clamp(3.5rem, 8vw, 8.5rem)`, la présentation reste à `clamp(2.75rem, 5.6vw, 5.5rem)`.
- **Course** (800, 3rem, mêmes réglages) : « Entrées », « Plats », « Desserts ». 2.25rem sur téléphone.
- **Title** (600, 1.875rem, interligne 1.2, -0.025em) : les noms des plats. 1.5rem sur téléphone.
- **Body** (400, 1.25rem, interligne 1.4) : les informations pratiques. Le texte de présentation passe à 1.5rem dès 768px, avec un interligne de 1.625 et 34ch de large au plus. Les détails des plats sont en 1.125rem.
- **Action** (600, 1.125rem) : les boutons de réservation. Celui de la section bleue est en 1.25rem.
- **Label** (400, 0.875rem) : les libellés « Personnes », « Jour », « Heure », dans leur champ.

Le nom « Chez Lina » est du texte, pas un logo : graisse 800, largeur 112 %, 1.5rem sur téléphone et 1.875rem ensuite.

### Named Rules
**The One Family Rule.** Mona Sans porte tout. Les titres utilisent l'utilitaire `display` ; aucune seconde police n'entre.

## Layout

La page va d'un bord à l'autre, sans conteneur centré. À partir de 768px, elle se divise en deux moitiés égales : le texte d'un côté, la photo de l'autre. En dessous, tout passe en une colonne.

- **Marges latérales :** 16px, puis 40px dès 768px.
- **Rythme vertical :** 80px, puis 112px dès 768px, pour les sections. Les blocs de la carte utilisent 64px, puis 112px.
- **Ouverture :** toute la hauteur de l'écran (`min-h-svh`), titre en haut, barre en bas. Une ligne dit le lieu et les jours (graisse 500, 1.125rem, puis 1.5rem) : sous le titre, puis à droite de sa dernière ligne dès 1280px.
- **Photos :** elles se touchent et touchent les bords. Sur téléphone, elles prennent un format 4/5 ou 4/3 ; sur grand écran, elles suivent la hauteur du texte ou 95svh.
- **Plats :** dès 768px, la liste reste collée sous l'en-tête pendant que les photos défilent.
- **En-tête :** fixe, 72px de haut.
- **Seuils utilisés :** 768px pour la page, 1024px pour la barre sur une ligne et les informations en deux colonnes.

### Named Rules
**The Always In Reach Rule.** Une action « Réserver une table » est toujours visible. Quand aucune action de la page (`data-booking`) n'est à l'écran, elle apparaît dans l'en-tête sur grand écran, ou collée en bas sur téléphone. Seules exceptions : la confirmation de `/reserver`, et `/reservation/[token]` tant que la réservation tient.

## Elevation & Depth

Aucune ombre sur l'accueil. La profondeur vient des photos ; les surfaces se séparent par des aplats (blanc, bleu, encre). L'en-tête est transparent sur la photo, puis devient blanc et opaque dès que la page défile, en 300ms.

Le mouvement reste discret :
- la photo d'ouverture se pose une fois (échelle 1.05 à 1, 1.6s, `cubic-bezier(0.16, 1, 0.3, 1)`) ;
- les textes apparaissent en montant de 1.5rem, au rythme du défilement ;
- les photos passent de l'échelle 1.1 à 1 dans leur boîte, sans jamais s'écarter les unes des autres.

### Named Rules
**The Visible First Rule.** Le contenu est visible par défaut. Les animations s'ajoutent seulement si le navigateur les gère et si le visiteur n'a pas demandé moins de mouvement.

## Shapes

Angles droits partout sur l'accueil (0px) : photos, barre, champs, boutons. Aucun contour, aucun filet entre les sections ou les plats ; l'espace suffit. Le focus est un trait net de 3px, blanc, bleu ou de la couleur du texte selon le fond.

L'espace équipe garde les formes de shadcn : boutons et champs arrondis (0.625rem), carte arrondie (0.875rem) avec son fin contour. C'est l'état actuel de `/login` et `/dashboard`, pas un modèle pour les pages publiques.

## Components

### Buttons
Des blocs pleins et francs, sans arrondi ni ombre.
- **Action fixe** (en-tête et téléphone) : fond bleu, texte blanc. 72px de haut dans l'en-tête, collée au bord droit ; au moins 64px en bas du téléphone, sur toute la largeur, avec la marge de sécurité de l'appareil. Survol : bleu mêlé de 15 % de noir. Focus : trait blanc de 3px, à l'intérieur. Sur téléphone, elle prend les couleurs inversées au-dessus de la section bleue (`data-on-blue`), focus bleu.
- **Action sur fond bleu :** couleurs inversées, fond blanc et texte bleu, 72px de haut. Survol : blanc mêlé de 12 % de bleu. Focus : trait blanc de 3px, décalé de 4px. Pleine largeur sur téléphone.
- **Boutons shadcn** (`components/ui/button.tsx`) : arrondis, 32px de haut par défaut, pour l'espace équipe. État désactivé : opacité 50 %.

### Barre de réservation
Le composant signature : un bloc blanc opaque posé sur la photo.
- **Forme :** une ligne dès 1024px (jour, personnes, heure, bouton), dans le même ordre au clavier. En dessous, le jour occupe la première ligne, puis personnes et heure, puis le bouton sur toute la largeur.
- **Champs :** des `select` natifs. Libellé gris en haut, valeur en graisse 600 dessous, chevron à droite. 64px de haut, puis 88px dès 1024px.
- **États :** survol gris très clair ; focus par un trait bleu de 3px à l'intérieur, à la souris aussi : les boutons « Réserver une table » de la page mènent au champ Jour et l'activent.
- **Sous la barre :** « Plus de 8 personnes ? Privatisez le restaurant » (vers `/privatiser`), en blanc sur la photo, avec un lien de 44px de haut.
- **Bouton :** le `Button` partagé, sans arrondi. 60px de haut, puis toute la hauteur de la barre dès 1024px. Focus : anneau blanc intérieur.

### Navigation
« Chez Lina » à gauche, puis « La carte » et « Nous trouver » en graisse 500, visibles aussi sur téléphone, sans menu caché. Sur une page traduite, « EN » ou « FR » suit, dans le même style. Texte blanc sur la photo, encre sur fond blanc. Survol : soulignement. Focus : trait de 3px de la couleur du texte (`focus-mark`).

### Réserver (`/reserver`)
En-tête blanc dès le départ. Dès 768px, le formulaire à gauche et une photo collée sous l'en-tête à droite ; sur téléphone, le formulaire seul.
- **Champs :** la forme de la barre (libellé gris en haut, valeur en graisse 600), avec un contour encre de 1px, car ils sont posés sur du blanc. 64px de haut.
- **Heures :** quatre blocs par service, l'heure et les places restantes. Choisie : fond encre, texte blanc. Sans assez de places : opacité 50 %, non cliquable. Pendant le chargement : de même, sans le nombre de places. En anglais, « pm » n'apparaît qu'à partir de 1024px, faute de place ; en dessous, le titre « Lunch » ou « Dinner » suffit et les lecteurs d'écran le lisent toujours.
- **Erreur :** contour et message rouges sous le champ, saisie conservée, focus sur le premier champ à corriger.
- **Confirmation :** la photo d'ouverture et son voile en haut (55svh, 65svh dès 768px), « C'est réservé. » dessus ; le détail sur fond blanc dessous. L'action bleue n'y apparaît pas, pour ne pas laisser croire que la réservation reste à faire : un lien « Réserver une autre table » la remplace.

### Voir et annuler (`/reservation/[token]`)
La même composition que la confirmation (`BookingDetail`) : « Votre table. », puis « C'est annulé. » une fois annulée.
- **Annuler :** bouton blanc à contour encre, 64px, puis confirmation sur place : « Oui, annuler » (fond encre) et « Non, garder ». Jamais bleu, jamais rouge.
- **Annulée :** « Réserver une table » en bleu revient.
- **Chargement, erreur :** en-tête blanc, une phrase en gris texte ; en cas d'erreur, un titre, la raison et « Réessayer » (fond encre).

### Privatiser (`/privatiser`)
En-tête blanc dès le départ. Le titre, puis la photo de la salle à fond perdu (36/19 ; 4/5 sur téléphone), trois faits et une section bleue.
- **Faits :** trois colonnes dès 768px, chacune sous un trait encre de 3px, avec un numéro en gris texte. C'est la seule page publique qui emploie ce trait.
- **Action :** « Appeler le… », blanc sur bleu. « Réserver une table » reste affiché en permanence (`ctaFromStart` de `SiteHeader`), car la page n'a pas d'action `data-booking`.

### Page introuvable
La photo d'ouverture et son voile, « Chez Lina » en haut, le titre et les actions en bas : « Réserver une table » en bleu, « Retour à l'accueil » souligné, le téléphone dans la phrase.

### Plats
Une liste sans carte ni filet : nom et détail à gauche, prix à droite sur la ligne du nom, 32px entre les plats (24px sur téléphone).

### Inputs (espace équipe)
Le champ shadcn : 32px de haut, contour gris, arrondi de 0.625rem. Focus : contour bleu et anneau bleu à 50 %. Erreur : contour et anneau rouges (`--destructive`). Le rouge sert seulement aux erreurs.

### Créneau (espace équipe)
Une ligne dépliable par horaire (`SlotCard`), sans carte : l'heure en `display` à gauche, à 112 % de largeur sur téléphone aussi, les couverts à droite, la jauge (`CapacityGauge`) dessous, puis les réservations une fois dépliée. Tout est replié à l'arrivée, pour que les quatre jauges tiennent sur un téléphone. Les places restantes s'ajoutent dès 768px. Un filet sépare les lignes.
- **Jauge :** barre encre sur fond gris (`--border`), jamais bleue ni rouge. Le texte dit tout ; la barre est décorative.
- **Statut :** « Arrivé » et « Absent » sont des boutons à contour ; enfoncé, le bouton passe en fond encre, texte blanc. Un second clic revient à « prévu ».
- **Annuler :** confirmation sur place, « Oui, annuler » (fond encre) et « Non, garder ».
- **Annulée :** la ligne reste affichée, en dernier, en gris texte, avec « Annulée » à la place des boutons.
- **Enregistrement :** les boutons de la réservation sont désactivés.
- **Vide :** « Aucune réservation », en gris texte.

### Pages de l'équipe
Un service à la fois : quatre lignes tiennent sur un écran de téléphone.
- **En-tête :** blanc et collant. « Chez Lina » à gauche, liens à droite ; sur téléphone, un bouton « Menu » déplie les liens.
- **Sélecteur Midi / Soir :** fond gris survol, choix actif en fond encre. Dès 1024px, il disparaît et les deux services se placent côte à côte.
- **Action de la page :** bleue ; collée en bas du téléphone, pleine largeur, 64px, angles droits. Dès 768px, dans la ligne du titre, arrondie. Désactivée, elle reste opaque.
- **Boutons et champs :** 44px au moins, 48px pour les champs.
- **Confirmation d'un ajout :** un bandeau encre au-dessus de l'action, 8 secondes, sans déplacer les jauges.
- **Téléphone d'un client :** souligné, encre, 44px de haut.
- **Formulaires :** un `dialog` en plein écran sur téléphone, une boîte de 32rem au-delà.
- **Connexion :** une photo du site, en haut sur téléphone, sur la moitié gauche dès 768px.

## Do's and Don'ts

### Do:
- **Do** garder « Réserver une table » toujours à portée, avec ces mots exacts.
- **Do** réserver le bleu franc (`--primary`) à l'action et aux grands aplats.
- **Do** utiliser Mona Sans avec l'utilitaire `display` pour les titres.
- **Do** laisser les photos aller jusqu'aux bords et se toucher.
- **Do** garder les angles droits (0px) sur les pages publiques, y compris `/reserver` et `/reservation/[token]`.
- **Do** garder les apparitions discrètes, et tout le contenu visible sans animation.

### Don't:
- **Don't** ajouter un second accent de couleur.
- **Don't** utiliser de dégradé, ni sur une photo, ni sur un fond.
- **Don't** utiliser d'effet de verre, de flou ou de barre translucide : la barre et l'en-tête blanc sont opaques.
- **Don't** encadrer les photos, les plats ou les sections.
- **Don't** aller vers le rétro : pas de fond crème, de serif nostalgique ou d'ardoise.
- **Don't** reprendre les formes arrondies de l'espace équipe sur les pages publiques.
