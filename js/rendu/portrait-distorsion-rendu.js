/**
 * LA DISTORSION — une foule dans un seul corps.
 * Un grand manteau de nuit fait de petites voix (les yeux), et un visage fatigué au milieu.
 * Canon : la mélancolie avant la menace.
 */
import { seedFraction } from './portrait-rendu-utils.js';
import {
    cadrerPortrait,
    clignement,
    dessinerBouche,
    dessinerYeux,
} from './portrait-visage-utils.js';

export const PALETTE_DISTORSION = {
    MANTEAU: '#2b1250',
    MANTEAU_CLAIR: '#43207a',
    LISERE: '#a34dff',
    VISAGE: '#12071f',
    YEUX: '#ffd9f4',
    YEUX_PEUR: '#ff6fb8',
    PAIX: '#8ff3ff',
    LARME: '#9fdcff',
};

const NB_VOIX = 14;
const COULEURS_BLOCS = ['#a34dff', '#ff4fa3', '#3fd8d0', '#6f7bff'];

/**
 * @param {Record<string, number | boolean | number[]>} p
 * @returns {'menacante'|'souffrante'|'curieuse'|'apaisee'}
 */
export function humeurDistorsionDepuisParams(p) {
    if (p.yeuxViolet === true) return 'apaisee';
    if (p.unOeil === true) return 'curieuse';
    if (p.paupiere === true || p.vacillant === true) return 'souffrante';
    return 'menacante';
}

function _tracerManteau(ctx, t, agitation, gonfle) {
    const nb = 22;
    ctx.beginPath();
    for (let i = 0; i <= nb; i++) {
        const a = Math.PI + (i / nb) * Math.PI;
        const bruit = Math.sin(i * 2.3 + t * 2) * agitation + (i % 2 ? agitation : 0);
        const x = 90 + Math.cos(a) * (62 * gonfle + bruit);
        const y = 116 + Math.sin(a) * (86 * gonfle + bruit);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
    }
    const pans = [168, 148, 126, 108, 90, 72, 54, 32, 12];
    pans.forEach((x, i) => {
        const y = i % 2 ? 222 : 246;
        ctx.lineTo(x + Math.sin(t * 1.3 + i) * 3, y + Math.sin(t * 1.7 + i * 2) * 4);
    });
    ctx.closePath();
}

/** Les autres voix : de petits yeux dans le manteau. */
function _dessinerVoix(ctx, t, humeur) {
    const P = PALETTE_DISTORSION;
    ctx.fillStyle = humeur === 'apaisee' ? P.PAIX : humeur === 'menacante' ? P.YEUX_PEUR : P.YEUX;
    for (let i = 0; i < NB_VOIX; i++) {
        const cote = i % 2 ? 1 : -1;
        const x = 90 + cote * (36 + seedFraction(i + 2) * 18);
        const y = 122 + seedFraction(i + 31) * 92;
        const eveil = Math.sin(t * (0.5 + seedFraction(i) * 0.6) + i * 2);
        const seuil = humeur === 'menacante' ? -0.7 : humeur === 'curieuse' ? 0 : 0.45;
        ctx.globalAlpha = eveil > seuil ? 0.8 : 0.16;
        const haut = humeur === 'apaisee' ? 1.4 : eveil > seuil ? 3.4 : 1;
        ctx.fillRect(x - 5, y - haut / 2, 3.4, haut);
        ctx.fillRect(x + 1.6, y - haut / 2, 3.4, haut);
    }
    ctx.globalAlpha = 1;
}

/** Morceaux de parties abandonnées, en orbite. */
function _dessinerBlocs(ctx, t, humeur, effetsReduits) {
    const vitesse = humeur === 'menacante' ? 0.7 : 0.22;
    for (let i = 0; i < 9; i++) {
        const a = (effetsReduits ? 0 : t * vitesse) + (i / 9) * Math.PI * 2;
        const r = 74 + seedFraction(i + 12) * 10;
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = COULEURS_BLOCS[i % COULEURS_BLOCS.length];
        const c = 5 + seedFraction(i + 50) * 4;
        ctx.fillRect(90 + Math.cos(a) * r - c / 2, 112 + Math.sin(a) * (r + 14) - c / 2, c, c);
    }
    ctx.globalAlpha = 1;
}

function _dessinerLarme(ctx, t) {
    const prog = (t * 0.35) % 1;
    ctx.globalAlpha = 1 - prog;
    ctx.fillStyle = PALETTE_DISTORSION.LARME;
    ctx.fillRect(68, 112 + prog * 46, 5, 8);
    ctx.globalAlpha = 1;
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {number} t
 * @param {Record<string, number | boolean | number[]> | null | undefined} params
 */
export function dessinerPortraitDistorsion(ctx, w, h, t, params) {
    const p = params ?? {};
    const P = PALETTE_DISTORSION;
    const effetsReduits = p.effetsReduits === true;
    const tAnim = effetsReduits ? 0.6 : t;
    const humeur = humeurDistorsionDepuisParams(p);
    const echelle = /** @type {number} */ (p.echelle ?? 1);

    if (p.fondTransparent === true) {
        ctx.clearRect(0, 0, w, h);
    } else {
        ctx.fillStyle = '#05020c';
        ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    cadrerPortrait(ctx, w, h, 100, echelle);
    _dessinerBlocs(ctx, tAnim, humeur, effetsReduits);

    const agitation = effetsReduits
        ? 0
        : humeur === 'menacante'
          ? 5
          : humeur === 'apaisee'
            ? 0.6
            : 2;
    const souffle = 1 + (effetsReduits ? 0 : Math.sin(tAnim * 1.2) * 0.015);
    ctx.shadowColor = humeur === 'apaisee' ? P.PAIX : P.LISERE;
    ctx.shadowBlur = 20;
    ctx.fillStyle = P.MANTEAU;
    _tracerManteau(ctx, tAnim, agitation, souffle);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = humeur === 'apaisee' ? P.PAIX : P.LISERE;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = P.MANTEAU_CLAIR;
    ctx.beginPath();
    ctx.ellipse(90, 100, 47, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.VISAGE;
    ctx.beginPath();
    ctx.ellipse(90, 103, 39, 43, 0, 0, Math.PI * 2);
    ctx.fill();
    _dessinerVoix(ctx, tAnim, humeur);

    const regards = {
        menacante: 'colere',
        souffrante: 'triste',
        curieuse: 'curieux',
        apaisee: 'heureux',
    };
    const bouches = { menacante: 'moue', souffrante: 'moue', curieuse: 'cri', apaisee: 'sourire' };
    const largeurs = { menacante: 11, souffrante: 7, curieuse: 4, apaisee: 10 };
    const couleurYeux =
        humeur === 'apaisee' ? P.PAIX : humeur === 'menacante' ? P.YEUX_PEUR : P.YEUX;
    dessinerYeux(ctx, 90, 98, {
        ecart: 17,
        rx: 8.5,
        ry: humeur === 'souffrante' ? 9 : 12,
        couleur: couleurYeux,
        fond: P.VISAGE,
        regard: /** @type {import('./portrait-visage-utils.js').Regard} */ (regards[humeur]),
        regardX: /** @type {number} */ (p.regardX ?? 0),
        ouverture: effetsReduits ? 1 : clignement(tAnim, 0.4),
        lueur: 14,
    });
    dessinerBouche(
        ctx,
        90,
        126,
        largeurs[humeur],
        /** @type {'ligne'|'sourire'|'moue'|'cri'} */ (bouches[humeur]),
        couleurYeux,
        /** @type {number} */ (p.parole ?? 0)
    );
    if (humeur === 'souffrante' && !effetsReduits) _dessinerLarme(ctx, tAnim);
    ctx.restore();
}
