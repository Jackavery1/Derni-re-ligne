import { CONFIG } from '../config/config-jeu.js';
import { RELIQUES } from '../config/contenu-jeu.js';
import { majStatsRelique } from '../achievements.js';
import { AudioMoteur } from '../audio/audio.js';
import { reagirRoboRelique } from '../ui/mascotte-robo.js';
import { proposerInfobulleRelique } from '../ui/infobulles-contexte.js';

const MAX_CELLULES_VIRUS = 6;

let deps = {};

export function configurerReliques(dependances) {
    deps = dependances;
}

function afficherAnnonceRelique(relique) {
    const notif = document.getElementById('notif-niveau');
    if (!notif) return;
    notif.textContent = `${relique.icone} ${relique.nom} !`;
    notif.style.color = relique.couleur;
    notif.style.borderColor = relique.couleur;
    notif.style.boxShadow = `0 0 30px ${relique.couleur}`;
    notif.classList.remove('visible');
    void notif.offsetWidth;
    notif.classList.add('visible');
}

function appliquerDoublon(piece, relique, forme, plateau) {
    for (let l = forme.length - 1; l >= 0; l--) {
        for (let c = 0; c < forme[l].length; c++) {
            if (!forme[l][c]) continue;
            const x = piece.x + c;
            const y = piece.y + l + 1;
            if (y < CONFIG.lignes && plateau[y][x] === 0) {
                plateau[y][x] = relique.couleur;
            }
        }
    }
}

function appliquerExplosion(piece, forme, plateau) {
    const cx = piece.x + Math.floor(forme[0].length / 2);
    const cy = piece.y + Math.floor(forme.length / 2);
    for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
            const nx = cx + dx;
            const ny = cy + dy;
            if (nx >= 0 && nx < CONFIG.colonnes && ny >= 0 && ny < CONFIG.lignes) {
                if (plateau[ny][nx] !== 0) {
                    deps.creerParticulesExplosion(nx, ny, plateau[ny][nx]);
                    plateau[ny][nx] = 0;
                }
            }
        }
    }
}

/** La pièce s'envole (Bulle, Fusée) : elle n'encombre jamais le plateau. */
function appliquerFlottaison(piece, forme, plateau) {
    for (let l = 0; l < forme.length; l++) {
        for (let c = 0; c < forme[l].length; c++) {
            const x = piece.x + c;
            const y = piece.y + l;
            if (!forme[l][c] || y < 0 || y >= CONFIG.lignes || plateau[y][x] === 0) continue;
            deps.creerParticulesExplosion(x, y, plateau[y][x]);
            plateau[y][x] = 0;
        }
    }
}

function appliquerCroissance(piece, forme, plateau, relique) {
    const voisins = [];
    const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
    ];
    for (let l = 0; l < forme.length; l++) {
        for (let c = 0; c < forme[l].length; c++) {
            if (!forme[l][c]) continue;
            dirs.forEach(([dy, dx]) => {
                const nx = piece.x + c + dx;
                const ny = piece.y + l + dy;
                if (
                    nx >= 0 &&
                    nx < CONFIG.colonnes &&
                    ny >= 0 &&
                    ny < CONFIG.lignes &&
                    plateau[ny][nx] === 0
                ) {
                    if (!voisins.find((v) => v.x === nx && v.y === ny)) {
                        voisins.push({ x: nx, y: ny });
                    }
                }
            });
        }
    }
    // Les creux de la pièce d'abord : la Spore forme un bloc plein au lieu de semer des trous.
    const dansPiece = ({ x, y }) =>
        x >= piece.x && x < piece.x + forme[0].length && y >= piece.y && y < piece.y + forme.length;
    voisins
        .sort((a, b) => Number(dansPiece(b)) - Number(dansPiece(a)))
        .slice(0, 4)
        .forEach(({ x, y }) => {
            plateau[y][x] = relique.couleur;
        });
}

function appliquerBlizzard(plateau) {
    let ligneHaute = CONFIG.lignes;
    for (let l = 0; l < CONFIG.lignes; l++) {
        if (plateau[l].some((c) => c !== 0)) {
            ligneHaute = l;
            break;
        }
    }
    if (ligneHaute <= 2) return;
    plateau.splice(ligneHaute, 0, Array(CONFIG.colonnes).fill(0));
    plateau.splice(0, 1);
}

function appliquerRemplissage(plateau, relique) {
    const trous = [];
    for (let c = 0; c < CONFIG.colonnes; c++) {
        let occupe = false;
        for (let l = 0; l < CONFIG.lignes; l++) {
            if (plateau[l][c] !== 0) occupe = true;
            else if (occupe) trous.push({ x: c, y: l });
        }
    }
    trous
        .sort((a, b) => b.y - a.y)
        .slice(0, 3)
        .forEach(({ x, y }) => {
            plateau[y][x] = relique.couleur;
        });
}

/** Efface, colonne par colonne, les cellules posées au-dessus d'un trou (6 au plus). */
function appliquerHack(plateau) {
    const colonnesBouchees = [];
    for (let c = 0; c < CONFIG.colonnes; c++) {
        const bouchon = [];
        let trouve = false;
        for (let l = 0; l < CONFIG.lignes && !trouve; l++) {
            if (plateau[l][c] !== 0) bouchon.push({ x: c, y: l });
            else trouve = bouchon.length > 0;
        }
        if (trouve) colonnesBouchees.push(bouchon);
    }
    colonnesBouchees
        .sort((a, b) => a.length - b.length)
        .flat()
        .slice(0, MAX_CELLULES_VIRUS)
        .forEach(({ x, y }) => {
            deps.creerParticulesExplosion(x, y, plateau[y][x]);
            plateau[y][x] = 0;
        });
}

/** La Fusée repart avec ce qui bouche sa colonne : sans trou dessous, elle n'y creuse pas de puits. */
function appliquerColonne(piece, forme, plateau) {
    appliquerFlottaison(piece, forme, plateau);
    const cx = piece.x + Math.floor(forme[0].length / 2);
    const sommet = plateau.findIndex((rangee) => rangee[cx] !== 0);
    if (sommet === -1) return;
    let fond = CONFIG.lignes - 1;
    while (fond > sommet && plateau[fond][cx] !== 0) fond--;
    for (let l = sommet; l < fond; l++) {
        if (plateau[l][cx] === 0) continue;
        deps.creerParticulesExplosion(cx, l, plateau[l][cx]);
        plateau[l][cx] = 0;
    }
}

function appliquerGravite(plateau) {
    for (let l = CONFIG.lignes - 2; l >= 0; l--) {
        for (let c = 0; c < CONFIG.colonnes; c++) {
            if (plateau[l][c] !== 0 && plateau[l + 1][c] === 0) {
                plateau[l + 1][c] = plateau[l][c];
                plateau[l][c] = 0;
            }
        }
    }
}

export function appliquerEffetRelique(relique, piece) {
    const etat = deps.obtenirEtat();
    const biomeActif = deps.obtenirBiomeActif();
    const forme = deps.obtenirForme(piece);
    const plateau = etat.plateau;
    const reliqueBiome = RELIQUES[biomeActif] ?? RELIQUES.classique;

    const effets = {
        doublon: () => appliquerDoublon(piece, relique, forme, plateau),
        explosion: () => appliquerExplosion(piece, forme, plateau),
        flottaison: () => appliquerFlottaison(piece, forme, plateau),
        croissance: () =>
            appliquerCroissance(piece, forme, plateau, RELIQUES.foret ?? reliqueBiome),
        blizzard: () => appliquerBlizzard(plateau),
        remplissage: () => appliquerRemplissage(plateau, RELIQUES.desert ?? reliqueBiome),
        hack: () => appliquerHack(plateau),
        colonne: () => appliquerColonne(piece, forme, plateau),
        gravite: () => appliquerGravite(plateau),
    };
    effets[relique.effet]?.();
    majStatsRelique(relique.effet);
    const biomeId = deps.obtenirBiomeActif?.() ?? relique.biomeId;
    proposerInfobulleRelique(biomeId, relique);
    afficherAnnonceRelique(relique);
    reagirRoboRelique();
    AudioMoteur.son('relique');
}
