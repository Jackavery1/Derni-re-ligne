/** LE TERMINAL — un vieil écran vert, une seule police, et beaucoup trop d'opinions. */
import { t } from '../i18n/langue.js';
import { rectArrondiPortrait } from './portraits-cutscene-utils.js';
import {
    cadrerPortrait,
    clignement,
    dessinerBouche,
    dessinerYeux,
} from './portrait-visage-utils.js';

export const PALETTE_TERMINAL = {
    COQUE: '#c9c3ae',
    COQUE_CLAIRE: '#ebe6d3',
    COQUE_OMBRE: '#8b8570',
    CADRE: '#3a3a33',
    ECRAN: '#03180c',
    ECRAN_ALERTE: '#240406',
    VERT: '#3dff86',
    ROUGE: '#ff5555',
    POSTIT: '#ffe36b',
    ENCRE: '#5b4a10',
    CABLE: '#6d6858',
};

/** @type {Record<string, { regard: import('./portrait-visage-utils.js').Regard, bouche: 'ligne'|'sourire'|'moue'|'cri', lignes: string[] }>} */
export const VISAGES_TERMINAL = {
    neutre: { regard: 'neutre', bouche: 'ligne', lignes: [t('> SYSTÈME'), t('> INIT OK')] },
    alerte: { regard: 'colere', bouche: 'cri', lignes: [t('> ALERTE'), t('> ANOMALIE')] },
    content: { regard: 'heureux', bouche: 'sourire', lignes: [t('> HUMEUR'), t('> OK (?)')] },
    triste: { regard: 'triste', bouche: 'moue', lignes: [t('> ERREUR'), t('> PAS GRAVE')] },
    gene: { regard: 'curieux', bouche: 'moue', lignes: [t('> CALCUL...'), t('> CALCUL...')] },
};

function _dessinerPied(ctx, balancement) {
    const P = PALETTE_TERMINAL;
    ctx.strokeStyle = P.CABLE;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (const cote of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(90 + cote * 22, 192);
        ctx.quadraticCurveTo(90 + cote * (30 + balancement), 214, 90 + cote * 26, 236);
        ctx.stroke();
        ctx.fillStyle = P.CADRE;
        rectArrondiPortrait(ctx, 90 + cote * 28 - 14, 232, 28, 12, 5);
        ctx.fill();
    }
    // Clavier porté comme une ceinture
    ctx.fillStyle = P.COQUE_OMBRE;
    rectArrondiPortrait(ctx, 34, 178, 112, 26, 6);
    ctx.fill();
    ctx.fillStyle = P.COQUE;
    rectArrondiPortrait(ctx, 34, 174, 112, 26, 6);
    ctx.fill();
    ctx.fillStyle = P.CADRE;
    for (let rang = 0; rang < 2; rang++) {
        for (let i = 0; i < 10; i++) ctx.fillRect(41 + i * 10, 179 + rang * 9, 7, 6);
    }
}

function _dessinerCoque(ctx, couleur) {
    const P = PALETTE_TERMINAL;
    ctx.strokeStyle = P.CABLE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(126, 42);
    ctx.lineTo(140, 16);
    ctx.stroke();
    ctx.save();
    ctx.fillStyle = couleur;
    ctx.shadowColor = couleur;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(140, 15, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = P.COQUE_OMBRE;
    rectArrondiPortrait(ctx, 16, 44, 150, 130, 16);
    ctx.fill();
    ctx.fillStyle = P.COQUE;
    rectArrondiPortrait(ctx, 14, 40, 148, 128, 16);
    ctx.fill();
    ctx.fillStyle = P.COQUE_CLAIRE;
    rectArrondiPortrait(ctx, 20, 44, 136, 6, 3);
    ctx.fill();
    ctx.fillStyle = P.CADRE;
    rectArrondiPortrait(ctx, 24, 54, 128, 96, 12);
    ctx.fill();
    for (let i = 0; i < 5; i++) ctx.fillRect(112 + i * 8, 156, 4, 7);
}

function _dessinerPostIt(ctx) {
    const P = PALETTE_TERMINAL;
    ctx.save();
    ctx.translate(22, 150);
    ctx.rotate(-0.12);
    ctx.fillStyle = P.POSTIT;
    ctx.fillRect(0, 0, 40, 26);
    ctx.fillStyle = P.ENCRE;
    ctx.font = 'italic 700 9px "Crimson Pro", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(t('Sois gentil.'), -1 + 2, 12, 36);
    ctx.fillText('V.', 28, 22);
    ctx.restore();
}

function _dessinerEcran(ctx, visage, couleur, alerte, tAnim, effetsReduits, parole) {
    const P = PALETTE_TERMINAL;
    ctx.save();
    rectArrondiPortrait(ctx, 30, 60, 116, 84, 9);
    ctx.clip();
    ctx.fillStyle = alerte ? P.ECRAN_ALERTE : P.ECRAN;
    ctx.fillRect(30, 60, 116, 84);

    ctx.fillStyle = couleur;
    ctx.globalAlpha = 0.75;
    ctx.font = '700 8px "Courier New", monospace';
    ctx.textAlign = 'left';
    visage.lignes.forEach((ligne, i) => ctx.fillText(ligne, 37, 72 + i * 10));
    ctx.globalAlpha = 1;

    dessinerYeux(ctx, 88, 101, {
        ecart: 21,
        rx: 7,
        ry: 10,
        couleur,
        fond: alerte ? P.ECRAN_ALERTE : P.ECRAN,
        regard: visage.regard,
        ouverture: effetsReduits ? 1 : clignement(tAnim, 1.3),
        lueur: 9,
    });
    dessinerBouche(ctx, 88, 122, 9, visage.bouche, couleur, parole);

    // Barre de chargement : elle charge depuis des années.
    const progression = effetsReduits ? 0.65 : 0.5 + 0.5 * Math.sin(tAnim * 0.5);
    ctx.globalAlpha = 0.3;
    ctx.fillRect(37, 135, 90, 3);
    ctx.globalAlpha = 0.9;
    ctx.fillRect(37, 135, 90 * progression, 3);
    if (effetsReduits || Math.floor(tAnim * 2) % 2 === 0) ctx.fillRect(132, 131, 6, 8);

    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#000';
    for (let y = 60; y < 144; y += 3) ctx.fillRect(30, y, 116, 1);
    ctx.restore();
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {number} t secondes
 * @param {Record<string, number | boolean | number[]> | null | undefined} params
 * @param {string} humeur
 */
export function dessinerPortraitTerminal(ctx, w, h, t, params, humeur) {
    const visage = VISAGES_TERMINAL[humeur] ?? VISAGES_TERMINAL.neutre;
    const alerte = humeur === 'alerte';
    const effetsReduits = params?.effetsReduits === true;
    const tAnim = effetsReduits ? 0.6 : t;
    const couleur = alerte ? PALETTE_TERMINAL.ROUGE : PALETTE_TERMINAL.VERT;
    const tremble = alerte && !effetsReduits ? Math.sin(tAnim * 38) * 0.9 : 0;

    ctx.save();
    cadrerPortrait(ctx, w, h, 100);
    _dessinerPied(ctx, effetsReduits ? 0 : Math.sin(tAnim * 1.6) * 2);
    ctx.translate(tremble, effetsReduits ? 0 : Math.sin(tAnim * 1.6) * 1.6);
    _dessinerCoque(ctx, couleur);
    const parole = /** @type {number} */ (params?.parole ?? 0);
    _dessinerEcran(ctx, visage, couleur, alerte, tAnim, effetsReduits, parole);
    _dessinerPostIt(ctx);
    ctx.restore();
}
