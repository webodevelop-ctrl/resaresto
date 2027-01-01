---
name: design
description: Règles visuelles du site Chez Lina (jetons, typographie, photos, mise en page, composants, états) et vérification par captures. À utiliser avant de créer ou de modifier une page, un composant ou un style visible, notamment `/`, `/reserver`, `/reservation/[token]`, `/login` et `/dashboard`, même pour une petite retouche de CSS ou de texte affiché.
---

# Design de Chez Lina

**Direction : « La table du soir ».** On voit la table, et on la réserve dessus. Des photos sombres et chaudes à fond perdu, des titres très grands et gras, une interface blanche, encre et bleue, des angles nets.

- `DESIGN.md` décrit la direction et son pourquoi. Ce skill en donne les règles. Si une décision change, mets à jour les deux.
- L'accueil sert de référence : `components/home/`, `app/globals.css`. Réutilise ses classes avant d'en écrire de nouvelles.
- **Pages publiques** (`/`, `/reserver`, `/reservation/[token]`, `/privatiser`) : toutes les règles s'appliquent.
- **Espace équipe** (`/login`, `/dashboard` et ses sous-pages) : mêmes couleurs et même police, mais les formes arrondies et les tailles de shadcn. Seuls les jetons, la police, les états de l'espace équipe et la vérification s'y appliquent.

## 1. Jetons

Les valeurs vivent dans `app/globals.css`. Utilise la classe, jamais la valeur en dur.

| Jeton | Classe | Valeur | Usage |
|---|---|---|---|
| Bleu franc | `primary`, `ring` | `oklch(0.47 0.27 264)` | Action de réservation, grand aplat, focus, sélection |
| Blanc | `background`, `primary-foreground` | `oklch(1 0 0)` | Fond des pages, barre, texte sur photo ou sur bleu |
| Encre | `foreground` | `oklch(0.16 0.012 262)` | Texte courant, fond du pied de page |
| Gris texte | `muted-foreground` | `oklch(0.556 0 0)` | Détails et libellés, sur fond blanc seulement |
| Gris survol | `muted` | `oklch(0.97 0 0)` | Survol des champs |
| Rouge | `destructive` | `oklch(0.577 0.245 27.325)` | Erreurs seulement |

- Le bleu est le seul accent : il dit « réserver » ou remplit une section entière. Il ne décore jamais un détail.
- Les couleurs chaudes viennent des photos, jamais de l'interface : pas de fond crème.
- Aucun dégradé, aucun flou, aucun effet de verre, aucune ombre.
- Pages publiques : angles à 0px, donc `rounded-none` sur tout composant shadcn. Ni contour ni filet autour des photos, des plats ou des sections.

## 2. Typographie

Mona Sans seule, chargée dans `components/root-document.tsx`. Aucune seconde police.

L'utilitaire `display` règle les titres : graisse 800, interligne 0.95, approche -0.035em, largeur 100 % sur téléphone et 112 % dès 768px.

| Rôle | Téléphone | Dès 768px | Style |
|---|---|---|---|
| Titre d'ouverture | `min(17.5vw,13svh)` | `min(12vw,20svh)` | `display` |
| Titre de section | `clamp(3rem,6.4vw,6.5rem)` | idem | `display` |
| Partie de la carte (« Plats ») | `text-4xl` | `text-5xl` | `display` |
| Nom de plat | `text-2xl` | `text-3xl` | `font-semibold tracking-tight` |
| Prix | `text-xl` | `text-2xl` | `font-medium` |
| Présentation | `text-xl` | `text-2xl` | `leading-relaxed`, `max-w-[34ch]` |
| Texte courant | `text-xl` | `text-xl` | graisse 400 |
| Détail de plat | `text-lg` | `text-lg` | `text-muted-foreground` |
| Bouton de réservation | `text-lg` | `text-lg` (`text-xl` sur fond bleu) | `font-semibold` |
| Libellé de champ | `text-sm` | `text-sm` | `text-muted-foreground` |

- Adapte la taille d'un titre de section à sa longueur : jusqu'à `clamp(3.5rem,8vw,8.5rem)` pour deux mots, `clamp(2.75rem,5.6vw,5.5rem)` pour une phrase.
- Aucun titre ne déborde ni ne coupe un mot à 360px de large. Mets une espace insécable là où une coupure serait laide (`de&nbsp;quartier`, `22&nbsp;€`).
- « Chez Lina » est du texte, pas un logo : graisse 800, largeur 112 %, `text-2xl`, puis `text-3xl` dans l'en-tête dès 768px.

## 3. Photos

- Prends-les dans `public/photos/`. Pour toute nouvelle photo, vérifie la licence et ajoute une ligne à `public/photos/sources.md`.
- Choisis des scènes sombres et chaudes : salle, table, plat, cuisine.
- Elles vont jusqu'aux bords de l'écran et se touchent. Ni marge, ni contour, ni arrondi, ni légende posée dessus.
- Texte sur photo : blanc, sur un voile noir uni (`bg-black/35`), jamais sur un dégradé.
- Utilise `next/image` avec `fill`, `object-cover` et un `sizes` exact (`(min-width: 768px) 50vw, 100vw` pour une moitié). Seule la photo d'ouverture porte `preload`.
- Règle `object-position` à chaque largeur : le sujet reste visible, sur téléphone aussi.
- Le texte alternatif, dans la langue de la page, décrit ce qu'on voit. Il ne prétend pas que la photo montre Chez Lina.
- N'invente rien pour donner envie : ni avis, ni note, ni récompense.

## 4. Mise en page

| | Téléphone (moins de 768px) | Grand écran (dès 768px) |
|---|---|---|
| Colonnes | Une seule | Deux moitiés égales, texte et photo (`md:grid-cols-2`) |
| Marges latérales | 16px (`px-4`) | 40px (`md:px-10`) |
| Sections | 80px (`py-20`) | 112px (`md:py-28`) |
| Blocs de la carte | 64px (`py-16`) | 112px (`md:py-28`) |
| Photos | Format 4/5 ou 4/3 | Hauteur du texte ou `95svh` |
| Action de réservation | Collée en bas, toute la largeur | Dans l'en-tête, au bord droit |

- La page va d'un bord à l'autre, sans conteneur centré. L'espace sépare les blocs.
- L'ouverture de l'accueil remplit l'écran (`min-h-svh`) : titre en haut, barre en bas, tous deux visibles sans défiler.
- L'en-tête est fixe, haut de 72px (`h-18`). Une ancre ou un bloc collant s'arrête dessous (`md:top-18`).
- Seuil de 1024px (`lg`) : barre de réservation sur une ligne, informations pratiques sur deux colonnes.
- Sur téléphone, rien ne défile horizontalement, et le bouton collé en bas ne cache pas la fin de la page (`pb-24` au pied de page).

## 5. Composants

- **Action de réservation :** les mots exacts « Réserver une table » (« Book a table » en anglais), toujours à portée. Toute action de la page porte `data-booking` ; `SiteHeader` affiche la sienne quand aucune n'est à l'écran. Son lien est `BOOKING_HREF` (`lib/booking.ts`), qui active le champ Jour. Une zone bleue porte `data-on-blue` : le bouton du téléphone y devient blanc.
- **Boutons :** des blocs pleins, sans arrondi ni ombre. Fond bleu et texte blanc ; couleurs inversées sur fond bleu. 72px de haut dans l'en-tête et sur fond bleu, au moins 64px en bas du téléphone, avec `env(safe-area-inset-bottom)`.
- **Barre de réservation** (`BookingBar`) : un bloc blanc opaque sur la photo.
  - Dès 1024px : jour, personnes, heure et bouton sur une ligne de 88px.
  - En dessous : jour, puis personnes et heure, puis bouton en pleine largeur. Champs de 64px, bouton de 60px.
- **Champs de la barre :** des `select` natifs, avec un vrai `label` gris en haut, la valeur en graisse 600 dessous et le chevron à droite. Reprends cette forme pour les champs des autres pages publiques, avec un contour encre de 1px sur fond blanc (`components/reserver/booking-form.tsx`).
- **En-tête :** « Chez Lina » à gauche, puis « La carte » et « Nous trouver », visibles aussi sur téléphone, sans menu caché. Sur une page traduite, « EN » ou « FR » suit (`translatedPath`).
- **`/privatiser` :** trois faits en colonnes, chacun sous un trait encre de 3px (seule page publique à l'employer) ; action « Appeler le… » sur fond bleu. Sans `data-booking` dans la page, passe `ctaFromStart` à `SiteHeader`.
- **Plats :** une liste sans carte ni filet. Nom et détail à gauche, prix à droite sur la ligne du nom, 24px entre les plats, 32px dès 768px.
- **Espace équipe :** les composants de `components/ui/`, sans changer leurs formes. Boutons d'au moins 44px, champs de 48px. Action de la page : `PAGE_ACTION_CLASSES`, collée en bas du téléphone. Formulaires : `FormDialog`. Créneaux : lignes dépliables (`SlotCard`), sans carte. Heures et titres en `display`, les heures à 112 % de largeur sur téléphone aussi.

## 6. États

| Élément | Survol | Focus clavier |
|---|---|---|
| Bouton bleu | Bleu mêlé de 15 % de noir | Trait blanc de 3px, à l'intérieur |
| Bouton blanc sur bleu | Blanc mêlé de 12 % de bleu | Trait blanc de 3px, décalé de 4px |
| Champ de la barre | `bg-muted` | Trait bleu de 3px, à l'intérieur, à la souris aussi |
| Bouton du téléphone sur la section bleue | Blanc mêlé de 12 % de bleu | Trait bleu de 3px, à l'intérieur |
| Lien de navigation | Soulignement | `focus-mark` : trait de 3px, couleur du texte |
| Champ de l'espace équipe | Aucun | Contour bleu et anneau bleu à 50 % |

- **En-tête :** transparent, texte blanc, en haut de la photo ; blanc opaque, texte encre, dès que la page défile, en 300ms. Sur une page sans photo d'ouverture, il est blanc dès le départ.
- **Désactivé :** opacité 50 %, non cliquable. Un créneau complet reste affiché, désactivé.
- **Erreur :** en rouge (`destructive`), avec un message en français qui dit quoi faire. La saisie est conservée.
- **Heure de `/reserver` :** choisie, fond encre et texte blanc ; sans assez de places ou pendant le chargement, désactivée. En anglais, « pm » n'est visible que dès 1024px.
- **Confirmation de `/reserver` :** photo d'ouverture en haut, détail sur fond blanc dessous. Pas d'action bleue, exception à « toujours à portée » : un lien « Réserver une autre table ».
- **`/reservation/[token]` :** même composition (`BookingDetail`), même exception tant que la réservation tient. « Annuler ma réservation » : blanc à contour encre, puis « Oui, annuler » (fond encre) et « Non, garder ». Annulée : l'action bleue revient.
- **Statut d'une réservation (espace équipe) :** bouton à contour ; enfoncé (`aria-pressed`), fond encre et texte blanc. Annulée : ligne en `text-muted-foreground`, « Annulée » à la place des boutons.
- **Enregistrement :** boutons concernés désactivés. **Liste vide :** une phrase en `text-muted-foreground` (« Aucune réservation »).
- **Mouvement :** discret, avec les classes existantes.
  - `hero-photo` : la photo d'ouverture se pose une fois.
  - `reveal` : le texte monte de 1.5rem au défilement.
  - `reveal-photo` : la photo passe de l'échelle 1.1 à 1 dans sa boîte.
- **Visible d'abord :** le contenu s'affiche sans animation. Toute animation va sous `prefers-reduced-motion: no-preference`, et sous `@supports` si elle suit le défilement.
- Un état absent d'ici (chargement, succès, liste vide) se compose avec ces jetons, puis s'ajoute à `DESIGN.md` et à ce skill.

## 7. Vérifier par une capture

**Toute page modifiée se vérifie par une capture, en grand écran et sur téléphone, et les écarts sont corrigés.** Un changement dans un fichier partagé (`app/globals.css`, `components/root-document.tsx`, `components/`) concerne toutes les pages qui l'utilisent.

1. Ouvre la page dans un navigateur (Playwright), sur `http://localhost:3000`. Réutilise le serveur s'il tourne déjà ; sinon, lance `npm run dev`, puis arrête-le à la fin.
2. Capture en **1440 × 900** et en **390 × 844** : le premier écran, puis la page entière. Range les captures hors du dépôt.
   - Pour la page entière, émule `prefers-reduced-motion: reduce` : sinon, les blocs `reveal` pas encore atteints sortent transparents.
   - Fais défiler la page avant la capture, pour charger toutes les images.
3. Capture aussi les états touchés par le changement : en-tête après défilement, bouton collé en bas, focus, erreur, créneau complet.
4. Regarde chaque capture et compare-la aux règles ci-dessus :
   - titres entiers, sans débordement ni défilement horizontal ;
   - photos jusqu'aux bords, sujet visible, texte lisible dessus ;
   - marges, colonnes et tailles conformes à la largeur ;
   - « Réserver une table » visible sur les pages publiques, sans rien cacher ;
   - un seul accent bleu ; ni arrondi, ni ombre, ni dégradé sur les pages publiques.
5. Corrige chaque écart, puis refais la capture dans les deux tailles, jusqu'à n'en voir aucun.
6. Dans ta réponse, dis ce que tu as vérifié et corrigé. Si une capture est impossible, dis-le : la page n'est alors pas vérifiée.
