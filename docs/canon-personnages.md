# CANON VISUEL DES PERSONNAGES — Dernière Ligne

## D'après les références Leonardo validées (12 juin 2026)

Ce document est la SOURCE DE VÉRITÉ pour le rendu Canvas des portraits.
Les images Leonardo sont des RÉFÉRENCES de design — les portraits du jeu
restent dessinés en Canvas (décision actée). Règle de conflit : quand un
trait existant en jeu est marqué « PRIORITAIRE », il l'emporte sur l'image.

Convention générale : fond du portrait transparent (le fond atmosphérique
par personnage existe déjà dans le système de cutscenes). Tous les hex sont
des constantes à coder en dur (leçon du premier renderer ROBO cassé).

**ROBO** : canon v3 « écran-visage » (implémenté dans `js/rendu-robo-donnees.js`).
L'ancien design rouge/violet est obsolète.

---

## 1. ROBO — protagoniste (canon v3 « L'écran-visage »)

**Rôle visuel** : attachant, minimaliste, cohérent avec l'univers navy/cyan.
C'est le visage du jeu.

**Principe** : capsule douce à écran-visage — une masse arrondie, un écran
sombre bombé sur la face avant, yeux en glyphes cyan. Expressivité via trois
canaux : glyphes des yeux, antenne, fenêtre-compartiment du torse.

**Silhouette**

- Corps unique : capsule verticale (ratio largeur/hauteur ≈ 0,72), pas de tête séparée
- Écran-visage : ~65–70 % de la moitié supérieure, rectangle très arrondi, léger bombé
- Fenêtre-compartiment : ~22 % de la largeur, mini-grille 3×2 — cinq cellules cyan,
  **une cellule éteinte** (ligne incomplète qu'il porte ; peut s'allumer en fin)
- Mains flottantes : deux mitaines arrondies détachées
- Pieds : deux demi-capsules courtes sous le corps
- Antenne : fine, bout sphérique cyan — amplificateur émotionnel n°1
- Lisible en 24×24 px (4 masses : capsule, deux mains, antenne)

**Palette**

| Élément                | Hex            | Note                        |
| ---------------------- | -------------- | --------------------------- |
| Coque                  | `#e6ecf7`      | Blanc lunaire bleuté        |
| Ombre de coque         | `#b8c4dd`      | Une teinte, pas de dégradés |
| Écran-visage           | `#070a1c`      | Navy distinct du fond       |
| Glyphes yeux + glow    | `#00f5ff`      | Cyan canonique ROBO         |
| Bout d'antenne         | `#00f5ff`      | Halo doux                   |
| Mini-grille torse      | `#00f5ff` 60 % | Cellule éteinte : `#1a2340` |
| Liseré écran / fenêtre | `#b8c4dd`      | Fin, discret                |

**Interdits** : rouge, violet (Distorsion), rose (VERA), jaune (SYSTÈME).
Aucun dégradé complexe, rivet ni texture métallique.

**Yeux-glyphes (humeurs narratives)**

| Humeur           | Glyphes       | Description                            |
| ---------------- | ------------- | -------------------------------------- |
| `neutre`         | `( ● ● )`     | Deux disques moyens, légèrement ovales |
| `content`        | `( ^ ^ )`     | Deux arcs convexes (sourire)           |
| `excite`         | `( ✦ ✦ )`     | Yeux ~130 %, antenne dressée           |
| `triste`         | `( ● ● )` bas | Disques ~80 %, coins tombants          |
| `alerte`         | `( ▮ ▮ )`     | Traits verticaux fins                  |
| _(bonus Tetris)_ | `( ▪ ▪ )`     | 600 ms post-Tetris : mini-carrés       |

Pas de bouche par défaut. En `content` fort ou fins : petit arc cyan sous les yeux autorisé.

**Antenne (second canal)**

| Humeur    | Position                                 |
| --------- | ---------------------------------------- |
| `neutre`  | Verticale, oscillation lente (timestamp) |
| `content` | Légèrement inclinée, rebond doux         |
| `excite`  | Dressée + bout qui pulse                 |
| `triste`  | Tombante, bout à 40 %                    |
| `alerte`  | Rigide, bout clignotant                  |

**Cohérence inter-écrans**

- Cutscenes : capsule + mains + pieds + antenne
- Panneau in-game : buste (capsule + antenne), humeurs liées aux événements
- Portraits dialogue : cadrage écran-visage + antenne
- Même palette et glyphes partout

**Humeurs** : implémentées dans `js/rendu-robo.js` et `js/rendu-robo-donnees.js`.
Le portrait cutscene consomme le même vocabulaire.

---

## 2. VERA — créatrice (référence : buste DE FACE, casque arrondi, halo)

⚠️ Référence mise à jour (13 juin) : l'image « looking at us » remplace la
première (regard levé). VERA regarde le joueur — c'est la bonne pose pour
le dialogue.

**Silhouette — rendu en jeu (v2.8.0)** :

- Dessin procédural lisse, comme les autres personnages :
  `js/portrait-vera-buste.js`, `js/portrait-vera-rendu.js`,
  `js/portrait-vera-donnees.js`. Il n'y a plus de sprite.
- Quatre expressions et un état `glitch`.
- Le buste N'EST PAS un rectangle : épaules tombantes distinctes, cou
  visible, tête détachée du tronc.
- Proportions à l'échelle du portrait : tête (casque compris) ≈ 40 % de
  la hauteur du buste ; largeur d'épaules ≈ 2,2× la largeur du cou.
- Le visage est STRUCTURÉ : sourcils, yeux, nez, lèvres, menton/mâchoire.

**Palette**

- Casque : coque arrondie bleu clair `#9ecde8`, reflets `#d4ecf8`,
  écouteurs latéraux `#7ab4d8`
- Visière : translucide — reflet diagonal clair `#c8ecf8`, teinte
  `#7fd4f0`, ombre `#3a7a96` ; les DEUX yeux restent lisibles à travers
- Yeux : bleus `#4a90c8`, stylisés (iris 2–3 px + point de brillance
  blanc), sourcils fins `#6a4a3a`
- Peau : `#e8b9a8`, ombres `#c89484`, lèvres `#c8786a`
- Cheveux : mèches auburn `#8a4a3a` qui dépassent du casque de part et
  d'autre du cou, reflets `#a8604a`
- Combinaison : blanc cassé `#e8edf5`, ombres de plis `#b8c4d6`, col haut
  zippé (fermeture `#8a98ac` centrale), liserés bleus `#3da8e0` suivant
  les coutures d'épaules
- Halo : anneau orbital magenta `#ff2d78` derrière la tête, passant
  devant ET derrière (deux arcs, comme l'anneau de l'Archiviste),
  particules magenta dispersées

**Pose canonique** : buste de face, regard vers le joueur, expression
calme et attentive.

**Humeurs (vocabulaire PROMPT A)** :

- `neutre` : pose canonique, halo en rotation lente
- `douce` : paupières mi-closes, micro-sourire, halo plus chaud (vers
  `#ff5a98`), particules ralenties
- `inquiete` : sourcils obliques, bouche fine, halo qui se fragmente
  (arc réduit ~220°), particules erratiques
- `determinee` : sourcils droits abaissés, bouche serrée, halo plein 360°
  plus fin et plus vif
- `glitch` (transmission dégradée) : décalage horizontal de bandes de
  scanlines (offset déterministe sur timestamp), désaturation partielle,
  halo clignotant, 1–2 colonnes de pixels déplacées

---

## 2 bis. LE TERMINAL (canon v2.7.0, identifiant `systeme`)

- Vieil écran cathodique beige, écran vert, visage en glyphes, barre de chargement qui n'aboutit jamais, clavier à la ceinture, petits pieds.
- Post-it jaune « Sois gentil. V. » toujours visible. Rouge uniquement en alerte.
- Parle en capitales, pince-sans-rire. Humeurs : `neutre`, `alerte`, `content`, `triste`, `gene`.
- Règles de VERA : n° 1 ne pas paniquer, n° 2 ne pas paniquer VERA, n° 3 arroser la plante, n° 4 ne jamais parler d'elle devant elle (raison des coupures). N° 5, écrite par lui : ne plus rien couper.

**Fil de l'histoire** : le dossier n° 1 est la partie de VERA enfant (« je reviens », 31 ans d'absence). Il lui manque trois cases : c'est la ligne au trou de la Trame.

## 3 à 6. Les gardiens et La Distorsion (canon v2.6.0)

> Remplace les emblèmes abstraits de juin 2026 (étoile, hexagones, monolithe, triangles). Un
> gardien parle, plaisante et se vexe : il lui faut un visage. Les anciens dessins restent dans
> l'historique git (v2.5.34).

Règles communes :

- un visage lisible à 108 px, avec au moins deux yeux ;
- trois humeurs qui changent le visage, pas seulement la couleur : `calme`, `agressif`,
  `vacillant` ;
- même épaisseur de trait et mêmes formes rondes que ROBO ;
- outils communs dans `js/rendu/portrait-visage-utils.js`.

| Personnage        | Silhouette                                                | Couleurs              | Agressif             | Vacillant                      | Fichier                        |
| ----------------- | --------------------------------------------------------- | --------------------- | -------------------- | ------------------------------ | ------------------------------ |
| **Le Brasier**    | gros feu bavard dans un socle de roche, deux poings       | orange, jaune, braise | flammes hautes, crie | petite flamme, sourire fatigué | `portrait-brasier-rendu.js`    |
| **La Sentinelle** | garde en armure de glace, casque à pointes, lance         | bleus glacés          | visière plissée      | casque fissuré, yeux ouverts   | `portrait-sentinelle-rendu.js` |
| **L'Archiviste**  | meuble à tiroirs, monocle, nœud papillon, fiches volantes | violet, laiton        | tiroirs ouverts      | fiches par terre               | `portrait-archiviste-rendu.js` |
| **L'Avant-Garde** | entraîneuse masquée, écharpe au vent                      | indigo, rose, or      | en garde             | bras baissés                   | `portrait-avantgarde-rendu.js` |
| **La Distorsion** | manteau de nuit plein de petits yeux, visage fatigué      | violet sombre         | `menacante`          | `souffrante`, `apaisee`        | `portrait-distorsion-rendu.js` |

La Distorsion garde sa règle d'or : la mélancolie avant la menace. Les petits yeux du manteau
sont les parties abandonnées qui parlent à travers elle.

---

## 7. LE NARRATEUR / LA TRAME — identité visuelle (PAS un portrait)

Décision actée et CONFIRMÉE (12 juin) : le narrateur n'a ni portrait ni
humeur. Mode narrateur = letterbox + texte centré. Ce qui suit lui donne
une PRÉSENCE sans visage : un motif de la Trame utilisable en (a) texture
subtile des bandes letterbox, (b) scène d'intro/key art, (c) fond du
Mémorial.

**Concept** : un tissage horizontal de lignes lumineuses — toutes les
lignes jamais complétées, déposées en strates. Des fils convergent depuis
le haut (les parties en cours) et se fondent dans le tissage (les parties
achevées). Aucune figure, aucun œil, aucune silhouette.

**Palette** : fond `#08081a`, strates du tissage : or pâle `#d8b86a`,
cyan éteint `#4a8a96`, violet `#6a5a9a`, magenta rare `#a8336a` (les
lignes douloureuses), lueur de fusion blanche très discrète.

**Prompt Leonardo (EN)** :

```
16-bit pixel art, abstract cosmic weave seen from the front, hundreds of
thin horizontal luminous threads layered like sediment strata, pale gold
and muted cyan and deep violet threads with rare magenta ones, a few
vertical threads descending from above and merging into the weave with a
soft white fusion glow, dark navy void background #08081a, no characters,
no faces, no figures, no eyes, calm and ancient atmosphere, clean pixel
clusters, game cutscene background
Negative: humanoid, figure, silhouette of a person, face, eye, creature,
text, watermark, letterbox bars
```

(Ajouter le suffixe de style commun + Style Reference ~0.35 sur l'ancre
observatoire, comme pour les 18 scènes.)

---

## Manquants (références à générer plus tard, prompts déjà dans prompts-images-personnages.md)

- La Distorsion (mélancolie imposée — humeurs menacante/souffrante/curieuse/apaisee)
- Le Système (neutre/alerte)

## Dossiers (v2.8.0)

Les parties abandonnées ont des visages : douze joueurs, un par monde à mission, plus V., n° 1, ouvert après la finale (`js/codex-donnees/dossiers.js`). Ton : drôle, jamais moqueur envers le joueur parti. Le Terminal note, ROBO prend sa défense. Les répliques en partie sont dans `js/histoire-textes/repliques-partie.js`.
