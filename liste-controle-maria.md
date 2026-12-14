# Liste de contrôle UX finale : Maria (partie 2)

Chapitres audités : suite du 02 (récifs, montée de la mer), suite du 03 (acidité, oxygène, curseur du pH), 04 (zone de minuit), 05 (Agir), déchets et fond marin, bouton son.
Fichiers : `css/partie-2.css`, `js/partie-2.js`, et mes sections dans `index.html`.
Liste de la page 13 des consignes. Date : décembre 2026.

> **Brouillon.** Ce que le code montre est rempli. Les lignes marquées **[à tester]** demandent un test dans le navigateur (clavier, 390 px, contraste), à faire moi-même avant de passer la ligne en « conforme ».

| Ligne | Statut | Ce que j'ai vérifié |
|---|---|---|
| **Structure** | Conforme | Un seul `h1` (accueil, partie du binôme). Mes chapitres en `h2`, les suites et les cartes en `h3`. Tous les textes sont dans le HTML ; les dessins (coraux, déchets, fond) sont en `aria-hidden`. Balises `section`, `footer` après `main`. |
| **Clavier** | [à tester] | Curseur du pH, champs de la pétition, cases à cocher et boutons sont des éléments natifs, donc atteignables à Tab. À faire : parcourir mes chapitres au clavier seul, vérifier l'ordre et que le focus reste visible sur le fond sombre. |
| **Mouvement** | Conforme | `prefers-reduced-motion` : coraux et algues immobiles, déchets déjà posés au fond, message de la bouteille affiché d'un coup, bulle cachée. Le bouton pause arrête le balancement des coraux, les algues, l'ondulation des déchets et l'écriture du message. Hors de l'écran, les animations se mettent en pause. |
| **Son et vidéo** | Conforme | Son coupé par défaut, rien ne démarre seul. Bouton rond sous « pause », avec un intitulé lu par les lecteurs d'écran, fondu à l'entrée et à la sortie. Aucune vidéo dans mes chapitres. |
| **Lisibilité** | [à tester] | Plus petit texte : `--fs-small` = 1rem (16 px). Les panneaux ont un voile « nuit » pour le texte blanc. À faire : mesurer le contraste des sources (`p.source`, rendu discret) et des textes sur les couleurs claires du chapitre 02. |
| **Adaptation** | [à tester] | Mises en page adaptées sous 48rem (768 px). Zones tactiles ≥ 44 px (`--tap`) sur les boutons, cases, liens et curseur. Aucune interaction au survol seul : le survol ne fait que colorer le soulignement des liens. À faire : vérifier 390, 768 et 1440 px, sans défilement horizontal. |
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

## Scores Lighthouse

| | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|
| Avant, ordinateur (`lighthouse/lighthouse-avant-desktop.jpg`) | 86 | 100 | 96 | 91 |
| Avant, mobile (`lighthouse/lighthouse-avant-mobile.jpg`) | 85 | 100 | 96 | 91 |
| Après, ordinateur | … | … | … | … |
| Après, mobile | … | … | … | … |

Mesures « avant » faites avec PageSpeed Insights sur https://cielo.techniques-graphiques.be/story/.
À faire : remettre la dernière version sur le serveur, relancer PageSpeed Insights sur la même adresse et enregistrer les captures « après » dans `lighthouse/`.
