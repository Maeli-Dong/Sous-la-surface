# AGENTS.md — Projet web immersif « La mer »

Question du site : **Si l'océan nous protège, qui protège l'océan ?**

## Le projet
- Site d'une seule page en HTML, CSS et JavaScript, **sans framework**, codé à deux (binôme).
- Chaque étudiant a ses propres fichiers :
  - `css/partie-1.css` + `js/partie-1.js` : chapitres 01 (hero), 02 (chaleur), 03 (CO₂)
  - `css/partie-2.css` + `js/partie-2.js` : chapitres suivants (binôme)
- `css/base.css` est commun : variables (reprises de Figma), typographie, composants (bouton, navigation, légende de donnée).
- Ne pas modifier les fichiers de l'autre étudiant.

## Règles
- Cible de compatibilité : **Baseline Widely available**.
- Accessibilité obligatoire : un seul `h1`, titres hiérarchisés, textes dans le HTML, focus visible, lien d'évitement, contraste 4,5:1, texte ≥ 16 px, zones tactiles ≥ 44 px.
- `prefers-reduced-motion` obligatoire, et bouton pause pour tout mouvement en boucle.
- Les variables CSS reprennent les noms des variables Figma (`--color-ecume`, `--color-brume`, `--color-lagon`, `--color-abysse`, `--color-nuit`…).
- Typographie (dans `base.css`) : une seule famille, Jost — titres et grands chiffres très fins (100–200) en capitales très espacées, textes légers (300). Style japonais épuré, sans écriture japonaise ni chinoise.
- Accueil : vidéo `accueil-vague.mp4` plein écran (pas de bandes noires), titre court « Sous la surface » en Jost très fin, question « Sans la mer, notre quotidien serait-il vraiment le même ? » en dessous (petites capitales espacées + carré vermillon), le tout dans le `h1`. Plongée au défilement (`--dive`) : la vidéo remonte avec un petit zoom (×1,18) et l'eau sombre monte du bas. Pas de lumière ajoutée dans le décor ; la seule image de décor est la grotte (chapitres 02–03).
- Ambiance : bleu nuit profond sur tout le site (plus de couleur principale par section) ; la palette Figma sert au texte et aux données.
- Bibliothèque : Three.js (copie locale `js/vendor/`, licence MIT) pour les poissons et bulles en 3D, chargée par import dynamique ; le site reste complet si elle ne charge pas.
- Navigation (dans `base.css`) : une ligne verticale à droite, un point par chapitre (`.chapters`). Le binôme ajoute un `<li>` par chapitre.
- Mise en page des chapitres : style japonais épuré, calme, beaucoup de vide. Titre très fin centré + 2e ligne petite et espacée avec un carré vermillon (`#e0573d`, seul accent). Verre presque invisible (`.panel`). Une grande bulle (`.bubble`, chapitres 02–03) dévoile seulement les titres de chapitre (`[data-bubble]`, masque CSS `.is-wiping`), puis tourne autour des textes et des schémas et se promène librement ; le contenu apparaît en fondu doux (`.reveal`) ; en mouvement réduit ou en pause, tout est visible et la bulle est cachée. Fioritures discrètes : jauge de profondeur à gauche, « Défiler », fils fins, petits sceaux vermillon. Petits schémas au trait blanc très léger (`.sketch`, SVG décoratif `aria-hidden`, l'info reste dans le texte) et motif de vagues sous les titres (`.motif`). La photo de la grotte sert de fond aux chapitres 02 et 03.
- Sources et crédits des images : regroupés dans `sources.txt` (choix du binôme : pas de source affichée sous les données). Le composant `.source` reste disponible.
- Pied de page : demandé par le brief (« Projet pédagogique, non officiel »), retiré de la page à la demande de l’étudiant·e — à rétablir si le jury l’exige (styles `.site-footer` conservés dans `base.css`).
- Utiliser les guides Modern Web Guidance (`npx modern-web-guidance@latest search "…"`).
