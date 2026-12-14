# Bilan avant le rendu : partie 2

Ce que j'ai fait sur le site « La mer », et ce qu'il reste à faire avant le rendu final.
Référence : liste des livrables, page 17 des consignes. Dernière mise à jour : 13/12/2026.

---

## Ce que j'ai fait

### Mes chapitres (`css/partie-2.css`, `js/partie-2.js`)

- **Suite du chapitre 02 : les récifs.** Les coraux, à gauche, pâlissent au défilement (blanchissement). Il y a aussi un passage sur la montée de la mer.
- **Suite du chapitre 03 : acidité et oxygène.**
  - Interaction signature : un curseur de pH dissout une coquille.
- **Chapitre 04, zone de minuit : « Ce qu'on y jette / et ce qu'on protège ».**
  - Le plastique, qui fait le lien avec une autre thématique du dossier.
  - La COP31.
  - Un graphique en barres des aires marines protégées, sur une échelle de 0 à 30 %.
  - Le traité sur la haute mer, comme avancée réelle.
- **Chapitre 05, le fond : « Agir ».**
  - Quatre façons d'agir, avec des liens explicites, aux trois niveaux : quotidien, ensemble, citoyen.
  - Le message dans la bouteille : cases à cocher, texte qui s'écrit, bouton copier.
  - La question d'appel à l'action en dernière phrase.
- **Déchets qui tombent.** Une bouteille, un sac et un film plastique entrent avec le chapitre 04. Ils coulent au défilement et se posent exactement sur la courbe du sol, en bas de la page.
- **Le fond marin.** Sol, coraux et algues dessinés par nous (`assets/ground.svg`, `corall.svg`, `seaweed.svg`). Les algues ondulent doucement.
- **Le son.**
  - Un bouton sous « pause », coupé par défaut, avec un fondu à l'entrée et à la sortie.
  - Deux boucles : le fond sous-marin et, très bas, une mélodie.
  - Le son continue quand on change d'onglet.
- **La page « Sources et crédits ».** `references.html`, avec `css/references.css` et `js/references.js`. Elle est classée par zone, les blocs apparaissent en glissant vers le haut, et elle se termine par le pied de page « Projet pédagogique, non officiel ».
- **`sources.txt`** est à jour : sources par chapitre, puis les sons avec leurs licences (CC0 et CC BY 4.0).

### Accessibilité et mouvement dans mes chapitres

- Titres en `h2` pour les chapitres et en `h3` pour les suites. Tous les textes sont dans le HTML.
- `prefers-reduced-motion` :
  - les déchets sont déjà posés au fond ;
  - les algues ne bougent pas ;
  - le texte de la bouteille s'affiche d'un coup.
- Le bouton pause arrête les algues, l'ondulation des déchets et l'écriture du message.
- Les boutons (son, copier, cases à cocher) se pilotent au clavier. Ils font au moins 44 px et ont un intitulé lu par les lecteurs d'écran.
- Aucun défilement horizontal à 390 px.

### Changements dans les fichiers communs ou du binôme (à signaler)

- `index.html` :
  - navigation en cinq zones (01 Surface → 05 Le fond : agir) ;
  - mes sections ;
  - bouton son ;
  - déchets et fond marin.
- `js/partie-1.js` et `css/partie-1.css` (fichiers du binôme, modifiés à ma demande) :
  - l'effet d'eau sous la souris est plus faible ;
  - la couleur la plus claire (écume) est retirée après la vidéo : le dégradé commence en brume.
- `AGENTS.md` décrit l'état actuel du site.

### Outil

J'ai codé avec **Claude Code** (assistant IA). C'est à noter dans le journal IA.

---

## Ce qui manque

### Livrables du rendu final

- [ ] **Mettre le site en ligne**, sur GitHub Pages ou Netlify. Vérifier ensuite qu'il s'ouvre sur un autre ordinateur et sur un téléphone, puis noter le lien ici.
- [ ] **Faire un commit.** Tout le travail depuis le commit « Partie 2 : chapitres 04 et 05… » n'est pas encore enregistré : page de références, fond marin, son, déchets…
- [ ] **Journal IA** : brouillon fait dans `journal-ia-maria.md`, à relire et compléter. Modèle pour la binôme : `journal-ia-maeli.md`. Il doit contenir :
  - l'outil utilisé (Claude Code) ;
  - les demandes principales ;
  - ce que j'ai gardé, corrigé ou refusé, et pourquoi.
  - Exemples à citer : la mélodie trop forte avec un écho désagréable, d'où le retour au fichier d'origine ; le curseur de volume, ajouté puis retiré ; les déchets qui chevauchaient le sol, corrigés.
- [x] **Liste de contrôle UX finale** de mes chapitres (`liste-controle-maria.md`, tests faits le 14/12/2026) (page 13 des consignes). Pour chaque ligne : « conforme », « à corriger » ou « écarté, avec raison ».
- [x] **Scores Lighthouse avant et après corrections** (captures dans `lighthouse/`), avec au moins trois corrections par rapport au premier audit.
- [ ] **Fichier Figma** complet, partagé avec l'enseignant. Le tableau des sources et licences doit aussi être à jour sur la page Recherche.
- [ ] **Préparer la présentation** :
  - mes chapitres ;
  - une décision UX que je défends (par exemple : son coupé par défaut, ou déchets déjà posés en mouvement réduit) ;
  - ce que l'audit a fait changer ;
  - savoir expliquer chaque partie de `partie-2.js`.
- [ ] Demander si mes fichiers doivent porter **mon prénom** (les consignes disent « fichiers CSS et JavaScript à son nom »).

### Dans le site

- [x] **Pied de page sur la page principale** (rétabli le 13/12/2026) : « Projet pédagogique, non officiel » et lien « Sources et crédits », après `main`.
- [x] **Sources à côté des données** (fait le 13/12/2026). Chaque chiffre a sa source et sa date juste en dessous, avec un lien vers la page d'origine : 10 lignes `p.source`, y compris sous les chiffres des chapitres 02 et 03 du binôme (à lui signaler).
- [ ] **Compléter les éléments marqués « à compléter »** dans `references.html` (8 au total) :
  - les 3 dates de consultation des sources du binôme ;
  - la licence de la vidéo d'accueil ;
  - la licence d'Aurora Flow ;
  - les liens du chapitre « Agir », à rouvrir pour vérifier que chaque association ou campagne est active.
- [ ] **Revérifier les chiffres** sur leurs sources avant la remise, en particulier les aires protégées et le traité sur la haute mer.
- [ ] **Three.js** : les consignes demandent un chargement depuis un CDN avec un commentaire qui explique pourquoi. C'est aujourd'hui une copie locale (`js/vendor/`) : la charger depuis un CDN, ou justifier ce choix dans le commentaire.
- [ ] **Poids des fichiers** (liste de contrôle « Performance ») :
  - [x] `accueil-vague.mp4` compressée le 14/12/2026 : de 68 Mo à 10 Mo (1280 × 720, 24 images/s, sans piste son) ;
  - [x] `assets/366159__dcsfx__underwater-loop-amb.wav` (66 Mo, inutilisé) : n'est plus dans le dossier ;
  - [x] fichiers inutilisés supprimés le 14/12/2026 : `grotte.jpg`, `caustiques.jpg`, `ville.jpg`, `mer-accueil.jpg`, `video-accueil-poster.jpg`, `eau-qui-bouge.mp4`, `mer.jpg` ;
  - les images en WebP ou AVIF sont préférables.
- [x] **Modern Web Guidance** installé dans le projet le 13/12/2026 (`npx modern-web-guidance@latest install`) : `.agents/skills/modern-web-guidance/`, lien pour Claude Code dans `.claude/skills/`, `skills-lock.json`.

### Avec le binôme

- [ ] Lui signaler les changements faits dans `partie-1.js` et `partie-1.css` (effet d'eau plus faible, dégradé sans écume), et les sources ajoutées sous ses chiffres (+90 %, répartition de la chaleur, 1/4 du CO₂).
- [ ] Parcourir le site ensemble de bout en bout : rythme, transitions entre nos parties, cohérence.
- [ ] Établir ensemble la liste des corrections, avec qui fait quoi.
