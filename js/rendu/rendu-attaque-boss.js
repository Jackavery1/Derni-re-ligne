/** Marque sur le plateau l'endroit où l'attaque d'un gardien va tomber. */
import { CONFIG } from '../config/config-jeu.js';
import { store, obtenirCtx } from '../etat/store-jeu.js';
import { attaqueAAnnoncer } from '../ui/boss-annonce-ui.js';
import { HAUTEUR_GLACE } from '../logique/boss-attaques.js';

const T = CONFIG.taille;
const LARGEUR = CONFIG.colonnes * T;
const HAUTEUR = CONFIG.lignes * T;

/** @param {CanvasRenderingContext2D} ctx */
function _symbole(ctx, texte, x, y, taille = 22) {
    ctx.font = `700 ${taille}px sans-serif`;
    ctx.fillText(texte, x, y);
}

/** @type {Record<string, (ctx: CanvasRenderingContext2D, cible: number[]) => void>} */
const MARQUES = {
    rangee_braise(ctx, [breche]) {
        ctx.fillStyle = ctx.strokeStyle = '#ff5a1f';
        for (let c = 0; c < CONFIG.colonnes; c++) {
            if (c === breche) continue;
            ctx.fillRect(c * T, HAUTEUR - T, T - 1, T);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        for (const c of [1, 4, 5, 8]) {
            if (c !== breche) _symbole(ctx, '▲', c * T + T / 2, HAUTEUR - T / 2, 16);
        }
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeRect(breche * T + 2, HAUTEUR - T + 2, T - 4, T - 4);
    },
    colonne_gelee(ctx, colonnes) {
        for (const c of colonnes) {
            ctx.fillStyle = '#aaeeff';
            ctx.fillRect(c * T, 0, T, HAUTEUR);
            ctx.fillRect(c * T, HAUTEUR - HAUTEUR_GLACE * T, T, HAUTEUR_GLACE * T);
            ctx.save();
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#ffffff';
            _symbole(ctx, '❄', c * T + T / 2, HAUTEUR - (HAUTEUR_GLACE * T) / 2);
            ctx.restore();
        }
    },
    permutation_colonnes(ctx, [a, b]) {
        ctx.fillStyle = '#b478ff';
        for (const c of [a, b]) ctx.fillRect(c * T, 0, T, HAUTEUR);
        const [gauche, droite] = a < b ? [a, b] : [b, a];
        ctx.globalAlpha = 1;
        ctx.fillStyle = ctx.strokeStyle = '#ffffff';
        const y = T * 5;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gauche * T + T / 2, y);
        ctx.lineTo(droite * T + T / 2, y);
        ctx.stroke();
        _symbole(ctx, '◀', gauche * T + T / 2, y, 18);
        _symbole(ctx, '▶', droite * T + T / 2, y, 18);
    },
    inverser_controles(ctx) {
        ctx.fillStyle = '#ffffff';
        _symbole(ctx, '▶ ◀', LARGEUR / 2, HAUTEUR / 2, 56);
    },
    distorsion_plateau(ctx, [sens]) {
        ctx.fillStyle = '#ffffff';
        const fleches = sens > 0 ? '▶ ▶ ▶' : '◀ ◀ ◀';
        for (const l of [6, 11, 16]) _symbole(ctx, fleches, LARGEUR / 2, l * T, 34);
    },
};

/** Effets que les marques rappellent encore une fois l'attaque tombée. */
const RAPPELEES = new Set(['inverser_controles', 'distorsion_plateau']);

export function dessinerAnnonceAttaque() {
    const ctx = obtenirCtx();
    const attaque = ctx && attaqueAAnnoncer();
    if (!attaque || (attaque.enCours && !RAPPELEES.has(attaque.type))) return;
    const marquer = MARQUES[attaque.type];
    if (!marquer) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const battement = 0.5 + 0.5 * Math.sin(performance.now() / 180);
    ctx.globalAlpha = attaque.enCours ? 0.14 : 0.2 + 0.2 * battement;
    marquer(ctx, store.histoire.boss.annonce?.cible ?? [attaque.sens]);
    ctx.restore();
}
