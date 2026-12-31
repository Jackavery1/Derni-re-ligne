# Dernière Ligne ✦

## [▶ Jouer à Dernière Ligne](https://jackavery1.github.io/Derni-re-ligne/)

Le jeu s'ouvre dans le navigateur, sur ordinateur ou sur téléphone. Rien à installer.

![ROBO affronte le Brasier](assets/captures/boss-large.jpg)

Il restait une ligne à terminer. Personne ne l'a fait, et le monde s'est cassé. Aidez ROBO, petit robot poli et légèrement dépassé, à réparer 17 mondes qui ont chacun leur musique, leurs pièces et leurs mauvaises habitudes.

Jeu de blocs narratif en Vanilla JS + Canvas 2D. PWA hors-ligne. [Confidentialité](https://jackavery1.github.io/Derni-re-ligne/confidentialite.html).

**Version : 2.24.0** — détails dans [CHANGELOG.md](CHANGELOG.md).

## Contenu

- Solo, **Coop** (2 joueurs), **Architecte** (puzzles), **Histoire** (campagne)
- Guideline : hold, ghost, 7-bag, SRS, DAS/ARR, lock delay, T-Spin
- 9 biomes arcade, achievements, profil, codex
- En français et en anglais (langue du navigateur, ou bouton dans les options)

| Touche    | Action       |
| --------- | ------------ |
| ← →       | Déplacer     |
| ↑ / Z / X | Tourner      |
| ↓         | Chute lente  |
| Espace    | Chute rapide |
| C / Maj   | Hold         |
| P / Échap | Pause        |

Contrôles complets : **Options → Contrôles**.

## Démarrage

```bash
npm install
npm start          # http://127.0.0.1:3000 — pas Live Server (modules ES)
npm test
npm run build      # → dist/
```

Équilibrage : `node scripts/simuler-campagne.mjs moyen occasionnel 20` fait jouer un robot dans tous les mondes et affiche son taux de réussite (jeu lancé avec `npm start`).

**Important :** n’ouvrez pas `index.html` via Live Server ou `file://` — les imports ES échouent et l’écran reste sur « Chargement… ». Utilisez **`npm start`** (voir [CONTRIBUTING.md](CONTRIBUTING.md)).

Utile : `npm run lint` · `npm run format:check` · `npm run typecheck` · `npm run verify:versions` · `npm run test:e2e` · `npm run sync:sw`

**Campagne complète (audit D9, ~60 min)** : `npm run test:e2e:d9` — sous-tests D9b dans `npm run test:e2e:audit` ; parcours intégral en CI nightly (`e2e-d9-nightly.yml`, voir [CONTRIBUTING.md](CONTRIBUTING.md)).

**Dev :** préférer `127.0.0.1` à `localhost` (HSTS). Après MAJ du SW : Ctrl+Shift+R. Debug : `?debug=1`. PWA locale : `?pwa=1` (SW actif en dev ; sinon désactivé sur localhost — voir `js/io/sw-dev.js`).

**Mobile en partie :** le jeu est jouable en portrait et en paysage (letterbox + contrôles tactiles ≥ 48 px) — voir E2E audit C12/C13 et [CONTRIBUTING.md](CONTRIBUTING.md).

Node 22+ (`.nvmrc`).

## Médias (conversion)

Les fichiers bruts (Suno, Leonardo.Ai) ne sont **jamais** commités. Déposez-les dans `sources-bruts/`, lancez la conversion, les sorties optimisées vont dans `assets/` (servies et commitées).

| Commande                | Source                                | Sortie                                  |
| ----------------------- | ------------------------------------- | --------------------------------------- |
| `npm run media:musique` | `sources-bruts/musique/{mondeId}.wav` | `assets/musique/` (.ogg + .m4a ou .mp3) |
| `npm run musique:liste` | `assets/musique/*.ogg` ou `.m4a`      | `js/audio/pistes-disponibles.js`        |
| `npm run media:scenes`  | `sources-bruts/scenes/scene_{id}.png` | `assets/cutscenes/` (960×540, palette)  |
| `npm run media:polices` | packages `@fontsource/*` (npm)        | `assets/fonts-dist/` (.woff2 latin)     |

**Prérequis audio :** [ffmpeg](https://ffmpeg.org/) (`winget install --id Gyan.FFmpeg -e`). Format cible : constante `FORMAT_CIBLE` dans `scripts/convertir-musique.mjs` (`opus` ou `mp3`).

**Noms des pistes :** le nom du fichier est l'identifiant du biome (`lave`, `ocean`…), du monde (`monde_boss_1`… prioritaire sur le biome), `narratif_cutscene` pour les scènes ou `menu_titre` pour le titre et la carte. Les tirets sont acceptés (`menu-titre`). La conversion coupe le fondu de fin et raccorde le morceau à son début pour qu'il tourne sans trou. Sans fichier, le jeu joue sa version synthétisée et ne fait aucune requête.

**Images :** `sharp` (devDependency). Budgets : `npm run audit:poids`.

### Livraison PWA (cache SW)

1. Convertir les médias : `npm run media:musique` / `media:scenes`
2. Régénérer le precache : `npm run build:precache` (dev) ou `npm run build` (prod)
3. Bumper `VERSION_SHELL` dans `sw.js` à chaque livraison
4. Vérifier : `npm run audit:poids` + tests offline (DevTools → Application)
5. Commit + tag

## Développement avancé

| Commande                      | Rôle                                                 |
| ----------------------------- | ---------------------------------------------------- |
| `npm run test:coverage`       | Couverture Vitest (seuils dans `vitest.config.mjs`)  |
| `npm run check:circular`      | Détection de dépendances circulaires (madge)         |
| `npm run check:outdated`      | Versions npm obsolètes                               |
| `npm run test:e2e:smoke:dist` | Smoke E2E sur bundle prod (hooks pre-push)           |
| `npm run analyze`             | Analyse taille bundle après `npm run build`          |
| `npm run sync:sw`             | Régénère la liste de cache du service worker         |
| `npm run format:check`        | Prettier (config `.prettierrc`)                      |
| `npm run verify:versions`     | Alignement package / index / SW / README / CHANGELOG |

Hooks **husky pre-push** : lint, format, typecheck, cycles, tests unitaires (~1–2 min). Build/smoke/E2E en CI ; options `$env:PRE_PUSH_BUILD='1'` ou `PRE_PUSH_FULL=1`.

E2E bundle prod : voir [CONTRIBUTING.md](CONTRIBUTING.md) (`E2E_DIST=1`). Release : [docs/versioning.md](docs/versioning.md) — `npm run release` puis tag `vX.Y.Z`.

## Docs

| Sujet         | Fichier                                                  |
| ------------- | -------------------------------------------------------- |
| Architecture  | [docs/architecture.md](docs/architecture.md)             |
| Index modules | [docs/modules-index.md](docs/modules-index.md)           |
| Accessibilité | [docs/accessibilite-wcag.md](docs/accessibilite-wcag.md) |
| Versioning    | [docs/versioning.md](docs/versioning.md)                 |
| Mode Histoire | [docs/mode-histoire.md](docs/mode-histoire.md)           |
| Nouveau biome | [docs/ajouter-un-biome.md](docs/ajouter-un-biome.md)     |
| Nouveau boss  | [docs/ajouter-un-boss.md](docs/ajouter-un-boss.md)       |
| Nouvel écran  | [docs/ajouter-un-ecran.md](docs/ajouter-un-ecran.md)     |
| Design tokens | [docs/design-tokens.md](docs/design-tokens.md)           |

Entrée code : `index.html` → `js/main.js` → `js/moteur.js`.

## Déploiement

Le workflow `deploy.yml` lance les contrôles, construit `dist/` puis publie **`dist/`** sur GitHub
Pages. Les sources ne sont pas servies telles quelles.

Réglage dépôt : **Settings → Pages → Source : GitHub Actions**.

Release : `npm run release:publish`.

## Licence

Tous droits réservés — [LICENSE](LICENSE). Polices, musiques et images : [crédits](https://jackavery1.github.io/Derni-re-ligne/credits.html). Sécurité : [SECURITY.md](SECURITY.md).
