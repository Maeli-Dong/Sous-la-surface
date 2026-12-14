# Journal IA : Maria

Projet « La mer » : *Si l'océan nous protège, qui protège l'océan ?*
Mes chapitres : partie 2 (`css/partie-2.css`, `js/partie-2.js`).

## Outil

- **Claude Code**, l'assistant de code d'Anthropic, dans l'application de bureau Claude et dans VS Code (modèle Claude Opus), du 12 au 14 décembre 2026.
- `AGENTS.md` à la racine décrit le projet pour l'assistant : règles d'accessibilité, Baseline Widely available, `prefers-reduced-motion`, variables Figma, fichiers de chacune. Je l'ai fait mettre à jour à chaque grosse modification.
- **Modern Web Guidance** : pas installé pendant les deux premières séances (12 et 13 décembre). Installé le 13 décembre (`npx modern-web-guidance@latest install`) : le guide est dans `.agents/skills/modern-web-guidance/`, relié à Claude Code par `.claude/skills/`. À partir de là, l'assistant peut s'appuyer sur ces guides. Il s'en est servi deux fois : pour le pied de page (recherche « accessible page footer landmark », puis le guide HTML sur les repères `header`/`main`/`footer`), et le 14 décembre pour la correction de contraste (guide « color » : 4,5:1 pour le texte courant, 3:1 pour le grand texte, et un `text-shadow` ne compte pas comme correction car il disparaît en mode contraste élevé ; d'où le voile « nuit » derrière la ligne trop claire plutôt qu'un halo). Pour les autres demandes, il a suivi les règles d'`AGENTS.md` sans ouvrir les guides.

## Demandes principales

1. **Mise en place.** Copier le dépôt de ma binôme dans le dossier du projet, et reprendre ses notes de sources.
2. **Le fond.** Remplacer l'image de fond par un dégradé de profondeur, sans coupure entre les chapitres, à partir d'une image modèle.
3. **Les poissons en 3D.** Moins de poissons, plus regroupés, qui montent du bas, qui entrent au chapitre 03 sans disparaître ensuite, un peu plus rapides.
4. **Le voile Aurora.** Adapter le composant React « Aurora Flow » (Componentry) en JavaScript sans framework, dans un fichier à part.
5. **Mes chapitres.** Passer à cinq chapitres, cinq zones de profondeur, à partir de notre plan :
   - suites des chapitres 02 (récifs, montée de la mer) et 03 (acidité, oxygène, curseur du pH) ;
   - chapitre 04 (plastique, COP31, aires protégées, traité sur la haute mer) ;
   - chapitre 05 « Agir ».
   - Placer la question « Si l'océan nous protège, qui protège l'océan ? » à la toute fin.
6. **Les déchets** qui tombent au défilement du chapitre 04 jusqu'au fond : plus rapides, plus regroupés.
7. **La page « Sources et crédits ».** Blocs qui glissent vers le haut en apparaissant.
8. **Le fond marin** avec nos dessins (`ground.svg`, `corall.svg`, `seaweed.svg`) et des algues qui ondulent.
9. **Le son.** Trois sons Freesound qui suivent la plongée (vagues en surface, fond sous-marin, mélodie très bas), coupés par défaut, avec leurs licences dans les sources.
10. **Sources sous chaque chiffre**, et un bilan de ce qui reste à rendre (`bilan-rendu.md`).
11. **Le chapitre 05.** Une pétition (prénom, nom) à la place de la carte « élu·es », et « Faites-nous part de votre engagement » pour le message dans la bouteille.
12. **La performance**, après le premier passage de Lighthouse : vidéo d'accueil compressée, police chargée sans bloquer la page, décor mis en pause hors de l'écran, fichiers inutilisés retirés, favicon.

## Ce que j'ai gardé, corrigé ou refusé

| Ce que l'IA a proposé ou fait | Ma décision | Pourquoi |
|---|---|---|
| La question finale placée au début du site | **Corrigé** : déplacée à la fin | C'est un appel à l'action ; la question du début porte sur ce que la mer fait pour nous. |
| Trop de poissons, qui apparaissent trop tard ou déjà animés | **Corrigé** en plusieurs fois | On doit les voir arriver en atteignant le chapitre 03. |
| L'effet d'eau sous la souris | **Réduit** deux fois | Trop visible, il détournait de la lecture. |
| L'écume, la couleur la plus claire, juste après la vidéo | **Retirée** | Trop lumineuse. Le dégradé commence maintenant en brume. |
| Les déchets posés sur le sol | **Corrigé** deux fois | Ils chevauchaient la ligne du sol. Ils se posent maintenant exactement sur la courbe. |
| La mélodie « rehaussée » (compressée) par l'IA pour être plus audible | **Refusé** : retour au fichier d'origine, joué très bas | Le traitement créait un écho désagréable pour les oreilles. |
| Un curseur de volume | **Refusé** : ajouté puis retiré | Inutile une fois la mélodie baissée ; le bouton son suffit. |
| La musique qui s'arrêtait quand on change d'onglet | **Corrigé** : elle continue | C'était un choix de l'IA, pas le mien. |
| Des dates de consultation pour les liens « Agir », mises sans que l'IA ait ouvert les pages | **Corrigé** : « lien à rouvrir avant la remise » | Une date de consultation doit être vraie. |
| Le pied de page | **Retiré** à ma demande, puis **rétabli** le 13 décembre | Les consignes exigent « Projet pédagogique, non officiel » et le lien vers les sources. Il est transparent pour laisser passer le dégradé. |
| Une pétition et un bouton « Envoyer » qui laissaient croire que les données partaient quelque part | **Corrigé** : une phrase précise que rien n'est envoyé | Le site est un exercice ; il ne doit pas tromper le visiteur ni ressembler à une vraie campagne. |
| La vidéo d'accueil de 68 Mo | **Corrigé** : compressée à 10 Mo (1280 × 720, sans son) | Lighthouse et la liste de contrôle (performance) : l'accueil mettait trop de temps à charger. |
| La mélodie en WAV (8,2 Mo) | **Corrigé** : je l'ai convertie moi-même en MP3 (1,4 Mo), l'IA a mis à jour le code et les crédits | Plus léger à charger ; la licence CC BY 4.0 permet de changer le format, et c'est signalé dans les crédits. |
| Three.js depuis un CDN, comme le proposent les consignes | **Gardé en copie locale**, avec un commentaire qui l'explique | Le site fonctionne même sans connexion, et il reste complet sans la 3D si elle ne charge pas. |
| Les sources seulement sur une page à part | **Corrigé** : source et date sous chaque chiffre | La liste de contrôle demande que chaque donnée ait sa source. |
| Le son coupé par défaut, l'arrêt du mouvement en mode réduit, le bouton pause | **Gardé** | C'est demandé par la liste de contrôle (son, mouvement). |
| La grande bulle qui saccadait au défilement | **Corrigé** : mouvement lissé | Elle sautait d'une cible à l'autre ; elle glisse maintenant sans à-coups. |
| Le favicon | **Ajouté** et relié dans les deux pages | Le navigateur cherchait `favicon.ico` et renvoyait une erreur (repérée par Lighthouse). |

## Ce que je retiens

- L'IA va vite, mais il faut tout vérifier dans le navigateur. Les déchets qui chevauchaient le sol et le son trop fort ne se voyaient qu'en testant.
- Elle peut inventer une information qui a l'air juste, comme une date de consultation. Je dois relire les sources moi-même.
- À la présentation, je dois pouvoir expliquer `js/partie-2.js` :
  - le calcul de la chute des déchets au défilement ;
  - le curseur du pH ;
  - le message dans la bouteille ;
  - le fondu du son.
- J'ai aussi fait modifier les fichiers de ma binôme (`partie-1.js`, `partie-1.css` : dégradé, poissons, effet d'eau). Je dois le lui dire.
