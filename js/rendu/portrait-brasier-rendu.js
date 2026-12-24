/** LE BRASIER — un gros feu bavard, posé dans un socle de roche. */
import { etatBossDepuisParams, seedFraction } from './portrait-rendu-utils.js';
import {
    cadrerPortrait,
    clignement,
    dessinerBouche,
    dessinerYeux,
    lireParamsGardien,
    regardDepuisEtat,
    tracerPolygone,
} from './portrait-visage-utils.js';

export const PALETTE_BRASIER = {
    ROUGE: '#d63a1a',
    ORANGE: '#ff7a1a',
    LISERE: '#ffd23a',
    COEUR: '#fff0a8',
    BRAISE: '#ff9a3a',
    VISAGE: '#4a0f08',
    ROCHE: '#3a2226',
    ROCHE_CLAIRE: '#5a3634',
};

/** Hauteurs relatives des langues de feu, de gauche à droite. */
const LANGUES = [0.42, 0.7, 1, 0.76, 0.5];

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} rayon demi-largeur du corps
 * @param {number} hauteur
 * @param {number} t
 * @param {number} agitation
 */
function _tracerFlamme(ctx, rayon, hauteur, t, agitation) {
    const base = 196;
    const pas = (rayon * 2) / LANGUES.length;
    ctx.beginPath();
    ctx.moveTo(90 - rayon * 0.82, base);
    ctx.quadraticCurveTo(
        90 - rayon * 1.25,
        base - hauteur * 0.32,
        90 - rayon,
        base - hauteur * 0.5
    );
    LANGUES.forEach((l, i) => {
        const x = 90 - rayon + pas * i;
        const ondule = Math.sin(t * 4 + i * 1.7) * agitation;
        const pointe = base - hauteur * (0.5 + l * 0.5) - ondule;
        ctx.quadraticCurveTo(x + pas * 0.1, pointe + 24, x + pas * 0.5 + ondule * 0.5, pointe);
        ctx.quadraticCurveTo(
            x + pas * 0.85,
            pointe + 26,
            x + pas,
            base - hauteur * (i === LANGUES.length - 1 ? 0.5 : 0.62)
        );
    });
    ctx.quadraticCurveTo(90 + rayon * 1.25, base - hauteur * 0.32, 90 + rayon * 0.82, base);
    ctx.closePath();
}

function _dessinerSocle(ctx, t, etat) {
    const P = PALETTE_BRASIER;
    ctx.fillStyle = P.ROCHE;
    tracerPolygone(ctx, [
        [24, 186],
        [48, 194],
        [90, 199],
        [132, 194],
        [156, 186],
        [146, 226],
        [116, 246],
        [64, 246],
        [34, 226],
    ]);
    ctx.fill();
    ctx.fillStyle = P.ROCHE_CLAIRE;
    tracerPolygone(ctx, [
        [24, 186],
        [48, 194],
        [90, 199],
        [132, 194],
        [156, 186],
        [152, 200],
        [90, 212],
        [28, 200],
    ]);
    ctx.fill();
    ctx.strokeStyle = etat === 'vacillant' ? P.ROUGE : P.ORANGE;
    ctx.globalAlpha = etat === 'vacillant' ? 0.5 : 0.75 + 0.25 * Math.sin(t * 3);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(58, 212);
    ctx.lineTo(68, 224);
    ctx.lineTo(62, 236);
    ctx.moveTo(112, 210);
    ctx.lineTo(106, 222);
    ctx.lineTo(118, 232);
    ctx.stroke();
    ctx.globalAlpha = 1;
}

function _dessinerPoings(ctx, t, etat) {
    const leve = etat === 'agressif' ? -34 + Math.sin(t * 9) * 4 : etat === 'vacillant' ? 22 : 4;
    ctx.fillStyle = PALETTE_BRASIER.ROCHE_CLAIRE;
    for (const cote of [-1, 1]) {
        const x = 90 + cote * 74;
        const y = 158 + leve + Math.sin(t * 1.6 + cote) * 3;
        tracerPolygone(ctx, [
            [x - 13, y - 7],
            [x - 2, y - 14],
            [x + 11, y - 9],
            [x + 13, y + 6],
            [x + 2, y + 13],
            [x - 11, y + 9],
        ]);
        ctx.fill();
    }
}

function _dessinerBraises(ctx, t, etat, effetsReduits) {
    const vitesse = etat === 'agressif' ? 0.6 : 0.25;
    for (let i = 0; i < 10; i++) {
        const prog = effetsReduits ? i / 10 : (t * vitesse + seedFraction(i + 1)) % 1;
        ctx.globalAlpha = (1 - prog) * (etat === 'vacillant' ? 0.45 : 0.9);
        ctx.fillStyle = i % 2 ? PALETTE_BRASIER.BRAISE : PALETTE_BRASIER.LISERE;
        const x = 30 + seedFraction(i + 20) * 120 + Math.sin(t * 2 + i) * 5;
        ctx.fillRect(x, 150 - prog * 140, 3.5, 3.5);
    }
    ctx.globalAlpha = 1;
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {number} t
 * @param {Record<string, number | boolean | number[]> | null | undefined} params
 */
export function dessinerPortraitBrasierCanon(ctx, w, h, t, params) {
    const {
        tAnim,
        effetsReduits,
        echelle,
        params: p,
        parole,
        regardX,
    } = lireParamsGardien(params, t);
    const etat = etatBossDepuisParams(p);
    const P = PALETTE_BRASIER;
    const taille = etat === 'agressif' ? 176 : etat === 'vacillant' ? 112 : 150;
    const largeur = etat === 'vacillant' ? 48 : 58;
    const agitation = effetsReduits ? 0 : etat === 'agressif' ? 9 : 4;
    const yYeux = etat === 'vacillant' ? 158 : 142;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    cadrerPortrait(ctx, w, h, 140, echelle);

    ctx.shadowColor = P.ORANGE;
    ctx.shadowBlur = etat === 'vacillant' ? 8 : 22;
    ctx.fillStyle = P.ROUGE;
    _tracerFlamme(ctx, largeur, taille, tAnim, agitation);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = P.ORANGE;
    _tracerFlamme(ctx, largeur * 0.84, taille * 0.84, tAnim + 0.4, agitation);
    ctx.fill();
    ctx.fillStyle = etat === 'vacillant' ? P.BRAISE : P.LISERE;
    _tracerFlamme(ctx, largeur * 0.64, taille * 0.62, tAnim + 0.8, agitation * 0.6);
    ctx.fill();

    dessinerYeux(ctx, 90, yYeux, {
        ecart: 17,
        rx: 7.5,
        ry: 11,
        couleur: P.VISAGE,
        fond: etat === 'vacillant' ? P.BRAISE : P.LISERE,
        regard: regardDepuisEtat(etat),
        regardX,
        ouverture: effetsReduits ? 1 : clignement(tAnim),
    });
    const bouche = etat === 'agressif' ? 'cri' : etat === 'vacillant' ? 'sourire' : 'ligne';
    dessinerBouche(ctx, 90, yYeux + 21, etat === 'agressif' ? 17 : 8, bouche, P.VISAGE, parole);

    _dessinerSocle(ctx, tAnim, etat);
    _dessinerPoings(ctx, tAnim, etat);
    _dessinerBraises(ctx, tAnim, etat, effetsReduits);
    ctx.restore();
}

export function viderCachePortraitBrasier() {
    /* rendu entièrement procédural : aucun cache */
}
