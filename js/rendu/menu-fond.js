import { BIOMES } from '../config/biomes.js';
import { obtenirEffetsReduits } from '../etat/store-jeu.js';
import { obtenirActions } from '../logique/actions-jeu.js';
import { obtenirCanvas } from '../logique/dom-utils.js';
import { dessinerVignetteTitre } from './menu-titre-robo.js';

/**
 * Lignes incomplètes qui dérivent derrière le menu (x = cellule, . = trou).
 * Aucune n'est entière : c'est tout le sujet du jeu.
 */
const MOTIFS_LIGNES = [
    'xxxx.xxxxx',
    'xx.xxx.x',
    'xxxxxx.x',
    'x.xxxxx.xx',
    'xxx..xxxx',
    'xxxxxxx.xx',
];
const NB_LIGNES_FOND = 14;
const MS_PAR_IMAGE = 16;

let canvasMenuFond = null;
let ctxMenuFond = null;
const lignesFond = [];
let graineFond = 7;
let tempsVignette = 0;
export let menuAnimActif = false;

function obtenirCanvasMenuFond() {
    if (typeof document === 'undefined') return null;
    if (!canvasMenuFond) {
        canvasMenuFond = obtenirCanvas('canvas-menu-fond');
        ctxMenuFond = canvasMenuFond ? canvasMenuFond.getContext('2d') : null;
    }
    return canvasMenuFond;
}

function obtenirDimensionsMenuFond() {
    const ecran = document.getElementById('ecran-titre');
    if (ecran) {
        return { w: ecran.clientWidth, h: ecran.clientHeight };
    }
    return { w: window.innerWidth, h: window.innerHeight };
}

/** Tirage pseudo-aléatoire déterministe (pas de Math.random dans la boucle de rendu). */
function tirageFond() {
    graineFond = (graineFond * 16807) % 2147483647;
    return graineFond / 2147483647;
}

function creerLigneFond(posYAleatoire = false) {
    const { w, h } = obtenirDimensionsMenuFond();
    const motif = MOTIFS_LIGNES[Math.floor(tirageFond() * MOTIFS_LIGNES.length)];
    const taille = Math.round(10 + tirageFond() * 12);
    const largeur = motif.length * taille;
    const couleurs = BIOMES.classique.couleursBlocs;
    return {
        motif,
        taille,
        x: Math.round(tirageFond() * (w + largeur * 0.6) - largeur * 0.8),
        y: posYAleatoire ? tirageFond() * h : -taille * 2,
        vy: 0.1 + tirageFond() * 0.3,
        couleur: couleurs[Math.floor(tirageFond() * couleurs.length)],
        opacite: 0.07 + tirageFond() * 0.13,
    };
}

export function initPiecesFond() {
    const canvas = obtenirCanvasMenuFond();
    if (!canvas) return;
    const { w, h } = obtenirDimensionsMenuFond();
    canvas.width = w;
    canvas.height = h;
    lignesFond.length = 0;
    for (let i = 0; i < NB_LIGNES_FOND; i++) lignesFond.push(creerLigneFond(true));
}

export function mettreAJourMenuFond(deltaTemps) {
    const canvas = obtenirCanvasMenuFond();
    if (!ctxMenuFond || !menuAnimActif || !canvas) return;

    const { w, h } = obtenirDimensionsMenuFond();
    if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
    }

    ctxMenuFond.clearRect(0, 0, w, h);

    const effetsReduits = obtenirEffetsReduits();
    const facteur = effetsReduits ? 0 : Math.max(0.5, deltaTemps / MS_PAR_IMAGE);
    for (let i = 0; i < lignesFond.length; i++) {
        const ligne = lignesFond[i];
        ligne.y += ligne.vy * facteur;
        if (ligne.y > h + ligne.taille) {
            lignesFond[i] = creerLigneFond(false);
            continue;
        }
        ctxMenuFond.globalAlpha = ligne.opacite;
        ctxMenuFond.fillStyle = ligne.couleur;
        for (let c = 0; c < ligne.motif.length; c++) {
            if (ligne.motif[c] !== 'x') continue;
            ctxMenuFond.fillRect(
                ligne.x + c * ligne.taille + 1,
                ligne.y + 1,
                ligne.taille - 2,
                ligne.taille - 2
            );
        }
    }
    ctxMenuFond.globalAlpha = 1;

    if (!effetsReduits) tempsVignette += deltaTemps / 1000;
    dessinerVignetteTitre(tempsVignette);
}

export function demarrerAnimationMenu() {
    if (menuAnimActif) return;
    menuAnimActif = true;
    const canvas = obtenirCanvasMenuFond();
    const { w, h } = obtenirDimensionsMenuFond();
    if (lignesFond.length === 0 || !canvas || canvas.width !== w || canvas.height !== h) {
        initPiecesFond();
    }
    obtenirActions().planifierBoucle?.();
}

export function arreterAnimationMenu() {
    menuAnimActif = false;
}

export { obtenirCanvasMenuFond };
