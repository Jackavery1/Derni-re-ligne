# Gestion de version

## Semver

Format **MAJEUR.MINEUR.PATCH** ([semver](https://semver.org/)). Historique : [CHANGELOG.md](../CHANGELOG.md).

| Fichier        | Rôle                                                                |
| -------------- | ------------------------------------------------------------------- |
| `package.json` | Source de vérité (`version`)                                        |
| `index.html`   | Query cache dev `js/main.js?v=X.Y.Z`                                |
| `sw.js`        | `VERSION_SHELL` (`dl-shell-vN`) + `VERSION_MEDIAS` (`dl-medias-vN`) |
| `README.md`    | Affichage version                                                   |
| `CHANGELOG.md` | Notes de release                                                    |

Vérification : `npm run verify:versions`

## Release

1. Rédiger la section `[X.Y.Z]` dans CHANGELOG.md et passer par une pull request.
2. Après la fusion, `deploy.yml` met le jeu en ligne.
3. Poser le tag `vX.Y.Z` sur le commit de fusion : `release.yml` crée la release GitHub avec les notes du CHANGELOG et une archive jouable, prête pour itch.io (limites vérifiées par `npm run verify:itch`).

Les versions 2.5.3, 2.5.4 et 2.6.0 à 2.23.0 n'ont pas de tag : leur historique est dans le CHANGELOG et les pull requests.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/) imposés par Husky (`commit-msg`). Scopes recommandés : `feat(codex)`, `fix(e2e)`, `docs(readme)`, `chore(deps)`.

## Branches

- **`main`** — stable, déployée sur GitHub Pages
- **`feat/*` / `fix/*`** — développement
- **Preview PR** — artefact `dist/` (`preview.yml`), équivalent staging

Politique merge : merge commit ou squash selon préférence équipe ; historique linéaire optionnel via squash sur PR GitHub.

## Cache service worker

- **`VERSION_SHELL`** : incrémenter à chaque livraison (`release.mjs` → `dl-shell-vN`)
- **`VERSION_MEDIAS`** : incrémenter si le format ou le jeu de médias change (musique, cutscenes)

Regénérer le precache : `npm run sync:sw` (dev) ou `npm run build` (prod).
