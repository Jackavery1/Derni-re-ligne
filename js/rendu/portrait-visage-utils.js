import { SEUIL_BOUCHE_OUVERTE } from './animation-parole.js';

/** Cadrage, regards et bouches partagés par les portraits des gardiens. */

/** @typedef {'neutre'|'colere'|'triste'|'curieux'|'heureux'} Regard */

/**
 * Place le dessin (repère de référence 180×260) dans le canvas.
 * Un canvas presque carré (combat de boss) est recadré sur le visage.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {number} yVisage ordonnée du visage dans le repère de référence
 * @param {number} echelle
 */
export function cadrerPortrait(ctx, w, h, yVisage, echelle = 1) {
    const buste = h / w < 1.25;
    const e = (buste ? Math.min(w, h) / 165 : Math.min(w / 180, h / 260)) * echelle;
    ctx.translate(w / 2, h / 2);
    ctx.scale(e, e);
    ctx.translate(-90, buste ? -(yVisage + 14) : -130);
}

/** @param {number} t secondes @param {number} phase */
export function clignement(t, phase = 0) {
    return (t + phase) % 4.2 < 0.13 ? 0.12 : 1;
}

/**
 * Deux yeux expressifs.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} cx
 * @param {number} cy
 * @param {{ ecart: number, rx: number, ry: number, couleur: string, fond: string, regard: Regard, ouverture?: number, lueur?: number, regardX?: number }} o
 */
export function dessinerYeux(ctx, cx, cy, o) {
    const ouverture = o.ouverture ?? 1;
    for (const cote of [-1, 1]) {
        const x = cx + cote * o.ecart + (o.regardX ?? 0) * o.rx * 0.5;
        const facteur = o.regard === 'curieux' && cote === 1 ? 1.35 : 1;
        const rx = o.rx * facteur;
        const ry = o.ry * facteur * ouverture;

        ctx.save();
        ctx.shadowColor = o.couleur;
        ctx.shadowBlur = o.lueur ?? 0;
        if (o.regard === 'heureux') {
            ctx.strokeStyle = o.couleur;
            ctx.lineWidth = Math.max(2.5, o.rx * 0.5);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(x, cy + ry * 0.35, rx, Math.PI * 1.12, Math.PI * 1.88);
            ctx.stroke();
            ctx.restore();
            continue;
        }
        ctx.fillStyle = o.couleur;
        ctx.beginPath();
        ctx.ellipse(x, cy, rx, Math.max(1, ry), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (o.regard !== 'colere' && o.regard !== 'triste') continue;
        const pente = o.regard === 'colere' ? 1 : -1;
        const interieur = x - cote * (rx + 3);
        const exterieur = x + cote * (rx + 3);
        const bas = cy - ry * 0.05;
        const haut = cy - ry * 0.95;
        ctx.fillStyle = o.fond;
        ctx.beginPath();
        ctx.moveTo(interieur, cy - ry - 5);
        ctx.lineTo(exterieur, cy - ry - 5);
        ctx.lineTo(exterieur, pente > 0 ? haut : bas);
        ctx.lineTo(interieur, pente > 0 ? bas : haut);
        ctx.closePath();
        ctx.fill();
    }
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} cx
 * @param {number} cy
 * @param {number} largeur
 * @param {'ligne'|'sourire'|'moue'|'cri'} forme
 * @param {string} couleur
 * @param {number} [parole] ouverture pendant la parole, de 0 à 1
 */
export function dessinerBouche(ctx, cx, cy, largeur, forme, couleur, parole = 0) {
    ctx.save();
    ctx.strokeStyle = couleur;
    ctx.fillStyle = couleur;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (forme === 'cri') {
        const cri = largeur * (0.52 + 0.3 * parole);
        ctx.ellipse(cx, cy + 2, largeur * 0.7, cri, 0, 0, Math.PI * 2);
        ctx.fill();
    } else if (parole > SEUIL_BOUCHE_OUVERTE) {
        const rx = Math.max(4, largeur * (0.85 - 0.25 * parole));
        ctx.ellipse(cx, cy + 1, rx, 1.5 + 6 * parole, 0, 0, Math.PI * 2);
        ctx.fill();
    } else {
        const courbe = forme === 'sourire' ? 8 : forme === 'moue' ? -6 : 0;
        ctx.moveTo(cx - largeur, cy);
        ctx.quadraticCurveTo(cx, cy + courbe, cx + largeur, cy);
        ctx.stroke();
    }
    ctx.restore();
}

/** @param {CanvasRenderingContext2D} ctx @param {number[][]} points */
export function tracerPolygone(ctx, points) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
}

/** @param {'calme'|'agressif'|'vacillant'} etat @returns {Regard} */
export function regardDepuisEtat(etat) {
    if (etat === 'agressif') return 'colere';
    if (etat === 'vacillant') return 'triste';
    return 'neutre';
}

/**
 * Paramètres communs aux quatre gardiens.
 * @param {Record<string, number | boolean | number[]> | null | undefined} params
 * @param {number} t
 */
export function lireParamsGardien(params, t) {
    const p = params ?? {};
    const effetsReduits = p.effetsReduits === true;
    return {
        effetsReduits,
        tAnim: effetsReduits ? 0.6 : t * /** @type {number} */ (p.vitesseAnim ?? 1),
        echelle: /** @type {number} */ (p.echelle ?? 1),
        params: p,
        parole: /** @type {number} */ (p.parole ?? 0),
        regardX: /** @type {number} */ (p.regardX ?? 0),
    };
}
