/** Buste de VERA dans le repère commun des portraits (180×260). */
import { PALETTE_VERA as P } from './portrait-vera-donnees.js';
import { SEUIL_BOUCHE_OUVERTE } from './animation-parole.js';
import { rectArrondiPortrait } from './portraits-cutscene-utils.js';

/** @typedef {'neutre' | 'douce' | 'inquiete' | 'determinee'} ExpressionVera */

const CX = 90;
/** Hauteur des yeux : sert aussi à cadrer le portrait. */
export const Y_YEUX_VERA = 104;

/** @param {Record<string, number | boolean | number[]>} params @returns {ExpressionVera} */
export function expressionVeraDepuisParams(params) {
    if (params.sourcils === true) return 'inquiete';
    if (params.visiereLumineuse === true) return 'determinee';
    return /** @type {number} */ (params.inclinaison ?? 0) > 0.04 ? 'douce' : 'neutre';
}

function _ellipse(ctx, x, y, rx, ry, couleur, rotation = 0) {
    ctx.fillStyle = couleur;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    ctx.fill();
}

export function dessinerCorpsVera(ctx) {
    // Épaules
    ctx.fillStyle = P.COMBINAISON;
    ctx.beginPath();
    ctx.moveTo(24, 262);
    ctx.bezierCurveTo(20, 206, 34, 184, 70, 174);
    ctx.lineTo(110, 174);
    ctx.bezierCurveTo(146, 184, 160, 206, 156, 262);
    ctx.closePath();
    ctx.fill();

    // Un seul côté à l'ombre
    ctx.fillStyle = P.COMBINAISON_OMBRE;
    ctx.beginPath();
    ctx.moveTo(110, 174);
    ctx.bezierCurveTo(146, 184, 160, 206, 156, 262);
    ctx.lineTo(130, 262);
    ctx.bezierCurveTo(134, 220, 128, 194, 104, 184);
    ctx.closePath();
    ctx.fill();

    // Liserés des épaules
    ctx.strokeStyle = P.LISERES;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (const cote of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(CX + cote * 46, 262);
        ctx.quadraticCurveTo(CX + cote * 48, 212, CX + cote * 26, 192);
        ctx.stroke();
    }

    // Cou et col
    ctx.fillStyle = P.PEAU_OMBRE;
    ctx.fillRect(CX - 13, 142, 26, 34);
    ctx.fillStyle = P.COMBINAISON;
    rectArrondiPortrait(ctx, CX - 25, 162, 50, 24, 10);
    ctx.fill();
    ctx.strokeStyle = P.FERMETURE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CX, 168);
    ctx.lineTo(CX, 262);
    ctx.stroke();
    ctx.fillStyle = P.LISERES;
    rectArrondiPortrait(ctx, CX - 4, 184, 8, 14, 3);
    ctx.fill();

    // Badge : la petite grille de Robo, avec sa case éteinte
    for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i === 4 ? P.COMBINAISON_OMBRE : P.LISERES;
        ctx.fillRect(108 + (i % 3) * 7, 216 + Math.floor(i / 3) * 7, 5.5, 5.5);
    }
}

export function dessinerCheveuxArriereVera(ctx, t) {
    const v = Math.sin(t * 1.4) * 2;
    for (const cote of [-1, 1]) {
        ctx.fillStyle = P.CHEVEUX;
        ctx.beginPath();
        ctx.moveTo(CX + cote * 34, 74);
        ctx.bezierCurveTo(
            CX + cote * 60,
            100,
            CX + cote * 56,
            140,
            CX + cote * (45 + v * 0.4),
            170 + v
        );
        ctx.quadraticCurveTo(CX + cote * 26, 172, CX + cote * 20, 146);
        ctx.closePath();
        ctx.fill();
    }
}

export function dessinerTeteVera(ctx) {
    // Visage rond, menton doux
    ctx.fillStyle = P.PEAU;
    ctx.beginPath();
    ctx.moveTo(CX - 41, 92);
    ctx.bezierCurveTo(CX - 42, 134, CX - 20, 154, CX, 154);
    ctx.bezierCurveTo(CX + 20, 154, CX + 42, 134, CX + 41, 92);
    ctx.bezierCurveTo(CX + 38, 52, CX - 38, 52, CX - 41, 92);
    ctx.fill();

    ctx.globalAlpha = 0.55;
    _ellipse(ctx, CX - 27, 126, 8, 5, P.JOUES);
    _ellipse(ctx, CX + 27, 126, 8, 5, P.JOUES);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = P.PEAU_OMBRE;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(CX, 118, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Mèches sous le casque
    ctx.fillStyle = P.CHEVEUX;
    ctx.beginPath();
    ctx.moveTo(CX - 43, 98);
    ctx.bezierCurveTo(CX - 42, 58, CX - 10, 60, CX + 12, 66);
    ctx.bezierCurveTo(CX - 4, 82, CX - 26, 82, CX - 43, 98);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(CX + 43, 98);
    ctx.bezierCurveTo(CX + 42, 66, CX + 24, 60, CX + 8, 64);
    ctx.bezierCurveTo(CX + 16, 80, CX + 32, 82, CX + 43, 98);
    ctx.fill();
    ctx.strokeStyle = P.CHEVEUX_REFLET;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CX - 33, 84);
    ctx.quadraticCurveTo(CX - 18, 72, CX - 2, 71);
    ctx.stroke();
}

export function dessinerCasqueVera(ctx) {
    ctx.fillStyle = P.CASQUE;
    ctx.beginPath();
    ctx.moveTo(CX - 47, 80);
    ctx.bezierCurveTo(CX - 46, 14, CX + 46, 14, CX + 47, 80);
    ctx.bezierCurveTo(CX + 26, 54, CX - 26, 54, CX - 47, 80);
    ctx.fill();
    ctx.strokeStyle = P.CASQUE_CLAIR;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(CX, 76, 36, Math.PI * 1.17, Math.PI * 1.38);
    ctx.stroke();

    // Visière relevée sur le front
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = P.VISIERE;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(CX - 38, 68);
    ctx.quadraticCurveTo(CX, 42, CX + 38, 68);
    ctx.stroke();
    ctx.globalAlpha = 1;

    for (const cote of [-1, 1]) {
        ctx.fillStyle = P.ECOUTEURS;
        rectArrondiPortrait(ctx, CX + cote * 47 - 8, 80, 16, 36, 8);
        ctx.fill();
        ctx.fillStyle = P.CASQUE_CLAIR;
        rectArrondiPortrait(ctx, CX + cote * 49 - 3, 88, 6, 20, 3);
        ctx.fill();
    }
    // Micro
    ctx.strokeStyle = P.ECOUTEURS;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CX - 47, 114);
    ctx.quadraticCurveTo(CX - 44, 140, CX - 25, 143);
    ctx.stroke();
    _ellipse(ctx, CX - 23, 143, 5, 4, P.ECOUTEURS);
}

/** @param {CanvasRenderingContext2D} ctx @param {ExpressionVera} expression */
function _dessinerSourcils(ctx, expression) {
    // [hauteur côté nez, hauteur côté tempe]
    const pentes = { neutre: [86, 87], douce: [84, 87], inquiete: [81, 89], determinee: [90, 85] };
    const [nez, tempe] = pentes[expression];
    ctx.strokeStyle = P.SOURCILS;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (const cote of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(CX + cote * 10, nez);
        ctx.quadraticCurveTo(CX + cote * 18, Math.min(nez, tempe) - 1, CX + cote * 28, tempe);
        ctx.stroke();
    }
}

function _dessinerYeux(ctx, expression, ouverture, regardX) {
    for (const cote of [-1, 1]) {
        const x = CX + cote * 18;
        if (expression === 'douce') {
            ctx.strokeStyle = P.PUPILLE;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(x, Y_YEUX_VERA + 5, 8, Math.PI * 1.12, Math.PI * 1.88);
            ctx.stroke();
            continue;
        }
        const grand = expression === 'inquiete' ? 1.12 : 1;
        const ry = Math.max(1, 10.5 * grand * ouverture * (expression === 'determinee' ? 0.8 : 1));
        _ellipse(ctx, x, Y_YEUX_VERA, 9 * grand, ry, '#ffffff');
        if (ouverture > 0.5) {
            const iris = expression === 'inquiete' ? 5.2 : 6.4;
            _ellipse(ctx, x + regardX, Y_YEUX_VERA + 1, iris, Math.min(ry, iris + 1), P.YEUX);
            _ellipse(ctx, x + regardX, Y_YEUX_VERA + 1, 3, 3.6, P.PUPILLE);
            _ellipse(ctx, x + regardX + 2.4, Y_YEUX_VERA - 2.4, 2, 2, '#ffffff');
        }
        ctx.strokeStyle = P.PUPILLE;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, Y_YEUX_VERA, 9.5 * grand, ry + 0.5, 0, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
    }
}

function _dessinerBouche(ctx, expression, parole) {
    const y = 134;
    if (parole > SEUIL_BOUCHE_OUVERTE) {
        _ellipse(ctx, CX, y + 1, 8 - 2 * parole, 2 + 5 * parole, P.LEVRES);
        return;
    }
    ctx.strokeStyle = P.LEVRES;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (expression === 'douce') {
        ctx.moveTo(CX - 11, y - 2);
        ctx.quadraticCurveTo(CX, y + 9, CX + 11, y - 2);
    } else if (expression === 'inquiete') {
        ctx.moveTo(CX - 8, y + 3);
        ctx.quadraticCurveTo(CX, y - 4, CX + 8, y + 3);
    } else if (expression === 'determinee') {
        ctx.moveTo(CX - 8, y + 1);
        ctx.quadraticCurveTo(CX + 2, y + 2, CX + 10, y - 3);
    } else {
        ctx.moveTo(CX - 8, y);
        ctx.quadraticCurveTo(CX, y + 4, CX + 8, y);
    }
    ctx.stroke();
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {ExpressionVera} expression
 * @param {number} ouverture paupières, de 0 (fermées) à 1
 * @param {number} regardX décalage du regard
 * @param {number} [parole] ouverture de la bouche, de 0 à 1
 */
export function dessinerExpressionVera(ctx, expression, ouverture, regardX, parole = 0) {
    _dessinerSourcils(ctx, expression);
    _dessinerYeux(ctx, expression, ouverture, regardX);
    _dessinerBouche(ctx, expression, parole);
}
