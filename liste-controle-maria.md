# Liste de contrôle UX finale : Maria (partie 2)

Chapitres audités : suite du 02 (récifs, montée de la mer), suite du 03 (acidité, oxygène, curseur du pH), 04 (zone de minuit), 05 (Agir), déchets et fond marin, bouton son.
Fichiers : `css/partie-2.css`, `js/partie-2.js`, et mes sections dans `index.html`.
Liste de la page 13 des consignes. Date : décembre 2026.

> Tests clavier, largeurs et contraste faits le 14/12/2026 sur le site en ligne (https://cielo.techniques-graphiques.be/story/), dans Chrome.

| Ligne | Statut | Ce que j'ai vérifié |
|---|---|---|
| **Structure** | Conforme | Un seul `h1` (accueil, partie du binôme). Mes chapitres en `h2`, les suites et les cartes en `h3`. Tous les textes sont dans le HTML ; les dessins (coraux, déchets, fond) sont en `aria-hidden`. Balises `section`, `footer` après `main`. |
| **Clavier** | Conforme | Parcours de mes chapitres à la touche Tab seule : 26 éléments, dans l'ordre de lecture (sources → curseur du pH → pétition → associations, carte par carte → copier le lien → cases de la bouteille → « Sources et crédits » du chapitre 05 puis du pied de page), puis retour au lien d'évitement. Aucun `tabindex` positif. Le focus est visible sur chaque élément (contour clair de 3 px + anneau « nuit » de 6 px), y compris sur le fond sombre. Le curseur du pH se règle aux flèches et avec Début/Fin, et son texte change (lu grâce à `aria-valuetext`). Le bouton « Envoyer mon engagement » reste hors du parcours tant qu'aucune case n'est cochée (désactivé), c'est voulu. |
| **Mouvement** | Conforme | `prefers-reduced-motion` : coraux et algues immobiles, déchets déjà posés au fond, message de la bouteille affiché d'un coup, bulle cachée. Le bouton pause arrête le balancement des coraux, les algues, l'ondulation des déchets et l'écriture du message. Hors de l'écran, les animations se mettent en pause. |
| **Son et vidéo** | Conforme | Son coupé par défaut, rien ne démarre seul. Bouton rond sous « pause », avec un intitulé lu par les lecteurs d'écran, fondu à l'entrée et à la sortie. Aucune vidéo dans mes chapitres. |
| **Lisibilité** | Conforme, après correction | Plus petit texte : 16 px partout dans mes chapitres (mesuré à 390, 768 et 1440 px). Contraste mesuré sur les vraies couleurs de l'écran, à l'endroit le plus clair (récifs, fond lagon) : texte des panneaux 5,4:1 ; notes 4,6:1. **À corriger, corrigé** : les sources (blanc à 85 %) tombaient à 4,4:1 → passées en blanc plein (5,4:1) ; la petite ligne « perdent leurs couleurs », posée sans panneau, tombait à 3,9:1 → voile « nuit » doux derrière elle (6:1). Grands titres fins : au moins 3,9:1, au-dessus du minimum de 3:1 pour le grand texte. Plus loin (zone crépusculaire, minuit, fond), le contraste dépasse 7:1. |
| **Adaptation** | Conforme | Testé à 390, 768 et 1440 px : aucun défilement horizontal, aucun élément de mes chapitres qui dépasse de l'écran. Zones tactiles ≥ 44 px partout (boutons, champs, cases avec leur étiquette, curseur, liens « Agir »). Seule exception : les liens des sources (23 px de haut), placés dans une phrase, ce qu'autorise la règle (exception « en ligne » du critère WCAG 2.5.8). Aucune interaction au survol seul. Remarque : la grande bulle passe parfois un instant devant le texte en se promenant ; elle est transparente et ne bloque pas les clics. |
| **Code** | Conforme | Variables CSS aux noms Figma (`--color-lagon`, `--color-nuit`…). Commentaires en français sur chaque bloc. `AGENTS.md` présent, Modern Web Guidance installé, journal IA rempli (`journal-ia-maria.md`). |
| **Performance** | Conforme | La mélodie est passée du WAV (8,2 Mo) au MP3 (1,4 Mo) le 14/12/2026. Les sons ne se chargent qu'au premier clic sur le bouton son. Les deux autres sons sont des extraits d'1 minute (2,6 Mo chacun). Mes dessins sont en SVG, sans image lourde. |
| **Information** | Conforme | Chaque chiffre a sa source et sa date juste en dessous (`p.source`), avec un lien vers la page d'origine. Les textes sont visibles sans attendre l'animation (le fondu `.reveal` est désactivé en mouvement réduit). |
| **Action** | Conforme | Actions aux trois niveaux (citoyen : pétition ; ensemble : associations ; quotidien : plastique) + partage. Liens explicites, avec « (nouvel onglet) » annoncé. `references.html` est à jour (pétition à la place des liens « élu·es »). Liens rouverts et fonctionnels le 14/12/2026 (surfrider.eu, seas-at-risk.org, breakfreefromplastic.org). |
| **Orientation** | Conforme | Ligne de navigation à droite, un point par chapitre ; les suites (`.chapter--suite`, sans id) gardent le point du chapitre allumé. Jauge de profondeur à gauche. Lien d'évitement en haut de page. |

## Corrections depuis le premier audit (au moins trois)

1. **Pied de page rétabli** sur la page principale : « Projet pédagogique, non officiel » et lien « Sources et crédits ».
2. **Sources sous chaque chiffre**, avec date et lien, au lieu d'une seule page à part.
3. **Performance** : vidéo d'accueil compressée (68 → 10 Mo), police chargée sans bloquer, décor en pause hors de l'écran, fichiers inutilisés retirés.
4. **Favicon** ajouté : Lighthouse signalait une erreur 404 sur `favicon.ico`.
5. **Chapitre 05** : la pétition et le message précisent que rien n'est envoyé.
6. **Son plus léger** : mélodie convertie en MP3 (8,2 → 1,4 Mo).
7. **Contraste** : sources en blanc plein (4,4 → 5,4:1) et voile derrière « perdent leurs couleurs » (3,9 → 6:1), après mesure sur les couleurs réelles de l'écran.

## Scores Lighthouse

| | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|
| Avant, ordinateur (`lighthouse/lighthouse-avant-desktop.jpg`) | 86 | 100 | 96 | 91 |
| Avant, mobile (`lighthouse/lighthouse-avant-mobile.jpg`) | 85 | 100 | 96 | 91 |
| Après, ordinateur | 78 | 100 | 100 | 91 |
| Après, mobile | 81 | 100 | 100 | 91 |

Mesures faites avec PageSpeed Insights sur https://cielo.techniques-graphiques.be/story/.

**Bonnes pratiques : 96 → 100** (favicon ajouté, plus d'erreur 404). **Accessibilité : 100** maintenu.

**Performance en baisse (86 → 78 sur ordinateur, 85 → 81 sur mobile).** Pourquoi :
- la page pèse environ 11 Mo, presque tout dans la vidéo d'accueil, et le serveur ne dit pas aux navigateurs de la garder en cache ;
- trop de JavaScript au chargement : sur ordinateur, le fil principal est occupé 2,8 s (shader, poissons, Aurora, déchets, bulle), temps de blocage 490 ms ;
- sur mobile, le plus grand élément (vidéo) s'affiche en 4,1 s ; Lighthouse signale aussi du JavaScript inutilisé (environ 136 Ko, surtout Three.js) et des fichiers CSS et JS non minifiés.

Écarté, avec raison : la minification. Les consignes demandent un code lisible et expliqué, on garde donc les fichiers tels quels.

Captures : `lighthouse/lighthouse-apres-mobile.jpg` et `lighthouse/lighthouse-apres-desktop.jpg` (14/12/2026).

À faire : remettre `css/partie-2.css` et `js/partie-2.js` sur le serveur. La version en ligne n'a pas encore la correction de contraste ni les dernières optimisations (coraux et algues en pause hors de l'écran). Les scores « après » ont été mesurés avant.
