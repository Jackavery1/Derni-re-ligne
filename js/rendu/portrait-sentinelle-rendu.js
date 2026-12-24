/** LA SENTINELLE — une garde en armure de glace, très à cheval sur le règlement. */
import { etatBossDepuisParams, seedFraction } from './portrait-rendu-utils.js';
import {
    cadrerPortrait,
    clignement,
    dessinerYeux,
    lireParamsGardien,
    regardDepuisEtat,
    tracerPolygone,
} from './portrait-visage-utils.js';

export const PALETTE_SENTINELLE = {
    GLACE_CLAIRE: '#e6f7ff',
    GLACE: '#a9d8f2',
    GLACE_MED: '#6aa9d6',
    GLACE_OMBRE: '#3a6f9f',
    VISIERE: '#0b1c33',
    YEUX: '#8ff0ff',
    CAPE: '#27527f',
    HAMPE: '#c9d6e6',
    FLEUR: '#ff8fc0',
    TIGE: '#5fd08a',
};

function _dessinerCape(ctx, t) {
    const vent = Math.sin(t * 1.1) * 3;
    ctx.fillStyle = PALETTE_SENTINELLE.CAPE;
    tracerPolygone(ctx, [
        [58, 122],
        [122, 122],
        [148 + vent, 244],
        [118, 238],
        [90, 248],
        [62, 238],
        [32 + vent, 244],
    ]);
    ctx.fill();
}

function _dessinerArmure(ctx) {
    const P = PALETTE_SENTINELLE;
    ctx.fillStyle = P.GLACE_MED;
    tracerPolygone(ctx, [
        [60, 126],
        [120, 126],
        [112, 200],
        [90, 214],
        [68, 200],
    ]);
    ctx.fill();
    ctx.fillStyle = P.GLACE;
    tracerPolygone(ctx, [
        [60, 126],
        [90, 134],
        [90, 214],
        [68, 200],
    ]);
    ctx.fill();
    ctx.strokeStyle = P.GLACE_CLAIRE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(70, 150);
    ctx.lineTo(90, 158);
    ctx.lineTo(110, 150);
    ctx.moveTo(72, 170);
    ctx.lineTo(90, 178);
    ctx.lineTo(108, 170);
    ctx.stroke();

    for (const c of [-1, 1]) {
        ctx.fillStyle = c < 0 ? P.GLACE_CLAIRE : P.GLACE;
        tracerPolygone(ctx, [
            [90 + c * 26, 118],
            [90 + c * 46, 104],
            [90 + c * 56, 128],
            [90 + c * 42, 146],
            [90 + c * 26, 138],
        ]);
        ctx.fill();
    }
}

function _dessinerCasque(ctx, etat) {
    const P = PALETTE_SENTINELLE;
    ctx.fillStyle = P.GLACE;
    [-26, -13, 0, 13, 26].forEach((dx, i) => {
        const haut = [40, 26, 10, 26, 40][i];
        tracerPolygone(ctx, [
            [90 + dx - 8, 62],
            [90 + dx * 1.15, haut],
            [90 + dx + 8, 62],
        ]);
        ctx.fillStyle = i % 2 ? P.GLACE_CLAIRE : P.GLACE;
        ctx.fill();
    });
    ctx.fillStyle = P.GLACE;
    tracerPolygone(ctx, [
        [56, 56],
        [90, 46],
        [124, 56],
        [128, 92],
        [112, 120],
        [90, 128],
        [68, 120],
        [52, 92],
    ]);
    ctx.fill();
    ctx.fillStyle = P.GLACE_MED;
    tracerPolygone(ctx, [
        [90, 46],
        [124, 56],
        [128, 92],
        [112, 120],
        [90, 128],
    ]);
    ctx.fill();
    ctx.fillStyle = P.VISIERE;
    tracerPolygone(ctx, [
        [61, 72],
        [119, 72],
        [122, 94],
        [100, 108],
        [80, 108],
        [58, 94],
    ]);
    ctx.fill();
    if (etat === 'vacillant') {
        ctx.strokeStyle = P.GLACE_OMBRE;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(108, 50);
        ctx.lineTo(102, 60);
        ctx.lineTo(110, 68);
        ctx.moveTo(74, 118);
        ctx.lineTo(80, 134);
        ctx.lineTo(74, 148);
        ctx.stroke();
    }
}

function _dessinerLance(ctx, t, etat) {
    const P = PALETTE_SENTINELLE;
    ctx.save();
    ctx.translate(150, 150);
    const angle = etat === 'agressif' ? -0.32 + Math.sin(t * 10) * 0.02 : 0.03;
    ctx.rotate(etat === 'vacillant' ? 0.45 : angle);
    ctx.fillStyle = P.HAMPE;
    ctx.fillRect(-2.5, -96, 5, 186);
    ctx.fillStyle = P.GLACE_CLAIRE;
    tracerPolygone(ctx, [
        [0, -134],
        [11, -104],
        [0, -92],
        [-11, -104],
    ]);
    ctx.fill();
    ctx.fillStyle = P.GLACE;
    ctx.beginPath();
    ctx.arc(0, 4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

/** Une fleur sort de la glace quand la Sentinelle doute. */
function _dessinerFleur(ctx, t) {
    const P = PALETTE_SENTINELLE;
    const x = 40 + Math.sin(t) * 1.5;
    ctx.strokeStyle = P.TIGE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, 246);
    ctx.quadraticCurveTo(36, 230, x, 216);
    ctx.stroke();
    ctx.fillStyle = P.FLEUR;
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + t * 0.2;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * 6, 212 + Math.sin(a) * 6, 4.6, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.fillStyle = '#ffe28a';
    ctx.beginPath();
    ctx.arc(x, 212, 3.6, 0, Math.PI * 2);
    ctx.fill();
}

function _dessinerNeige(ctx, t, effetsReduits) {
    ctx.fillStyle = PALETTE_SENTINELLE.GLACE_CLAIRE;
    for (let i = 0; i < 9; i++) {
        const prog = effetsReduits ? i / 9 : (t * 0.12 + seedFraction(i + 3)) % 1;
        ctx.globalAlpha = 0.6 * Math.sin(prog * Math.PI);
        ctx.fillRect(12 + seedFraction(i + 40) * 156 + Math.sin(t + i) * 4, prog * 240, 3, 3);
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
export function dessinerPortraitSentinelleCanon(ctx, w, h, t, params) {
    const {
        tAnim,
        effetsReduits,
        echelle,
        params: p,
        parole,
        regardX,
    } = lireParamsGardien(params, t);
    const etat = etatBossDepuisParams(p);
    const P = PALETTE_SENTINELLE;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    cadrerPortrait(ctx, w, h, 86, echelle);
    _dessinerCape(ctx, tAnim);
    _dessinerArmure(ctx);
    _dessinerLance(ctx, tAnim, etat);
    // Pas de bouche sous la visière : le casque s'anime et les yeux brillent plus fort.
    ctx.save();
    ctx.translate(0, -2.5 * parole);
    _dessinerCasque(ctx, etat);
    dessinerYeux(ctx, 90, 88, {
        ecart: 15,
        rx: 7.5,
        ry: 8.5,
        couleur: P.YEUX,
        fond: P.VISIERE,
        regard: regardDepuisEtat(etat),
        regardX,
        ouverture: effetsReduits ? 1 : clignement(tAnim, 1.3),
        lueur: (10 + 16 * parole) * Number(p?.glow ?? 1),
    });
    ctx.restore();
    if (etat === 'vacillant') _dessinerFleur(ctx, tAnim);
    _dessinerNeige(ctx, tAnim, effetsReduits);
    ctx.restore();
}

export function viderCachePortraitSentinelle() {
    /* rendu entièrement procédural : aucun cache */
}
