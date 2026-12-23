import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { TETROMINOS } from '../js/config/config-jeu.js';

vi.mock('../js/etat/bus-jeu.js', () => ({ emettre: vi.fn(), ecouter: vi.fn() }));

import {
    archi,
    archi_calculerEtoiles,
    archi_changerPiece,
    archi_estPositionValide,
    archi_parserSilhouette,
    archi_reinitialiserEtatNiveau,
    archi_verrouillerPiece,
} from '../js/logique/archi-logique.js';

const niveaux = JSON.parse(readFileSync('data/archi-niveaux.json', 'utf8'));

function cellules(forme) {
    return forme.flatMap((rang, l) => rang.flatMap((v, c) => (v ? [[l, c]] : [])));
}

/** Range les poses du bas vers le haut ; null si une pièce devait passer à travers une autre. */
function ordreDePose(poses) {
    const restantes = [...poses];
    const ordre = [];
    while (restantes.length) {
        const i = restantes.findIndex((pose) =>
            pose.cases.every(([l, c]) =>
                restantes.every(
                    (autre) => autre === pose || !autre.cases.some(([y, x]) => x === c && y < l)
                )
            )
        );
        if (i < 0) return null;
        ordre.unshift(restantes.splice(i, 1)[0]);
    }
    return ordre;
}

function resoudre() {
    const libre = archi.silhouetteParsee.map((ligne) => [...ligne]);
    const stock = Object.fromEntries(archi.inventaire.map((p) => [p.type, p.qteDispo]));
    const poses = [];
    const chercher = () => {
        const l = libre.findIndex((ligne) => ligne.includes(true));
        if (l < 0) return ordreDePose(poses);
        const c = libre[l].indexOf(true);
        for (const type of Object.keys(stock)) {
            if (!stock[type]) continue;
            for (const [rotation, forme] of TETROMINOS[type].rotations.entries()) {
                const pleines = cellules(forme);
                const [y0, x0] = [l - pleines[0][0], c - pleines[0][1]];
                const cases = pleines.map(([y, x]) => [y0 + y, x0 + x]);
                if (!cases.every(([y, x]) => libre[y]?.[x])) continue;
                cases.forEach(([y, x]) => (libre[y][x] = false));
                stock[type]--;
                poses.push({ type, rotation, x: x0, y: y0, cases });
                const solution = chercher();
                if (solution) return solution;
                poses.pop();
                stock[type]++;
                cases.forEach(([y, x]) => (libre[y][x] = true));
            }
        }
        return null;
    };
    return chercher();
}

describe('niveaux Architecte', () => {
    it.each(niveaux.map((n) => [n.id, n]))('%s se termine avec 3 étoiles', (_id, niveau) => {
        archi.niveauActuel = niveau;
        archi_parserSilhouette(niveau);
        archi_reinitialiserEtatNiveau();
        const solution = resoudre();
        expect(solution).not.toBeNull();

        let resultat;
        for (const { type, rotation, x, y } of solution) {
            archi.pieceActuelle = { type, rotation, x, y };
            for (let haut = y; haut >= 0; haut--) {
                expect(archi_estPositionValide({ type, rotation, x, y: haut })).toBe(true);
            }
            resultat = archi_verrouillerPiece();
        }
        expect(resultat).toBe('termine');
        expect(archi.piecesUtilisees).toBe(niveau.parPieces);
        expect(archi.scorePartie).toBe(1000);
        expect(archi_calculerEtoiles(archi.scorePartie)).toBe(3);
    });

    it('changer de pièce ne la pose jamais dans une case occupée', () => {
        archi.niveauActuel = niveaux.find((n) => n.pieces.length > 1);
        archi_parserSilhouette(archi.niveauActuel);
        archi_reinitialiserEtatNiveau();
        archi.pieceActuelle.y = 10;
        for (let l = 10; l < 14; l++) archi.plateau[l].fill('#fff', 2, 9);
        archi_changerPiece();
        expect(archi_estPositionValide(archi.pieceActuelle)).toBe(true);
    });
});
