/** Dessins canvas des personnages cutscene. */
import { dessinerRobo } from './rendu-robo.js';
import { obtenirHumeurRoboCutscene } from './portraits-cutscene-etat.js';
import { dessinerPortraitVeraCanon } from './portrait-vera-rendu.js';
import { dessinerPortraitDistorsion } from './portrait-distorsion-rendu.js';
import { dessinerPortraitBrasierCanon } from './portrait-brasier-rendu.js';
import { dessinerPortraitSentinelleCanon } from './portrait-sentinelle-rendu.js';
import { dessinerPortraitArchivisteCanon } from './portrait-archiviste-rendu.js';
import { dessinerPortraitAvantgardeCanon } from './portrait-avantgarde-rendu.js';
import { dessinerPortraitTerminal } from './portrait-terminal-rendu.js';

/** @param {Record<string, number | boolean | number[]> | null | undefined} params */
function _portraitVera(ctx, w, h, t, params) {
    dessinerPortraitVeraCanon(ctx, w, h, t, params);
}

/** @param {Record<string, number | boolean | number[]> | null | undefined} params */
function _portraitDistorsion(ctx, w, h, t, params) {
    dessinerPortraitDistorsion(ctx, w, h, t, { ...(params ?? {}), fondTransparent: true });
}

function _portraitNarrateur(ctx, w, h, t) {
    const cx = w / 2;
    const cy = h / 2;

    for (let i = 0; i < 4; i++) {
        const r = 15 + i * 10 + Math.sin(t * 0.8 + i * 0.5) * 2;
        ctx.strokeStyle = `rgba(255,255,255,${0.04 - i * 0.007})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
    }

    for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + t * 0.2;
        const r = 38;
        ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.2 * Math.sin(t + i)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.15);
    ctx.globalAlpha = 0.55 + 0.3 * Math.sin(t * 1.2);
    ctx.fillStyle = '#fff';
    ctx.font = '32px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255,255,255,0.3)';
    ctx.shadowBlur = 16;
    ctx.fillText('✦', 0, 0);
    ctx.restore();
}

/** @param {Record<string, number | boolean | number[]> | null | undefined} params */
function _portraitBrasier(ctx, w, h, t, defaite = false, params) {
    const p = { ...(params ?? {}), vacillant: params?.vacillant === true || defaite };
    dessinerPortraitBrasierCanon(ctx, w, h, t, p);
}

/** @param {Record<string, number | boolean | number[]> | null | undefined} params */
function _portraitSentinelle(ctx, w, h, t, defaite = false, params) {
    const p = { ...(params ?? {}), vacillant: params?.vacillant === true || defaite };
    dessinerPortraitSentinelleCanon(ctx, w, h, t, p);
}

/** @param {Record<string, number | boolean | number[]> | null | undefined} params */
function _portraitArchiviste(ctx, w, h, t, params) {
    dessinerPortraitArchivisteCanon(ctx, w, h, t, params);
}

/** @param {Record<string, number | boolean | number[]> | null | undefined} params */
function _portraitAvantgarde(ctx, w, h, t, params) {
    dessinerPortraitAvantgardeCanon(ctx, w, h, t, params);
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {string} personnageId
 * @param {number} t
 * @param {{ humeur?: string, params?: Record<string, number | boolean | number[]> | null }} [options]
 */
export function dessinerPortraitCutsceneInterne(ctx, w, h, personnageId, t, options = {}) {
    ctx.clearRect(0, 0, w, h);
    const params = options.params ?? null;
    const humeur = options.humeur ?? 'neutre';

    switch (personnageId) {
        case 'robo':
            dessinerRobo(ctx, w, h, obtenirHumeurRoboCutscene(), t, { fondTransparent: true });
            break;
        case 'vera':
            _portraitVera(ctx, w, h, t, params);
            break;
        case 'distorsion':
            _portraitDistorsion(ctx, w, h, t, params);
            break;
        case 'systeme':
            dessinerPortraitTerminal(ctx, w, h, t, params, humeur);
            break;
        case 'brasier':
            _portraitBrasier(ctx, w, h, t, humeur === 'vacillant', params);
            break;
        case 'brasier_voix':
            _portraitBrasier(ctx, w, h, t, humeur !== 'calme' && humeur !== 'agressif', params);
            break;
        case 'sentinelle':
            _portraitSentinelle(ctx, w, h, t, humeur === 'vacillant', params);
            break;
        case 'sentinelle_voix':
            _portraitSentinelle(ctx, w, h, t, humeur !== 'calme' && humeur !== 'agressif', params);
            break;
        case 'archiviste':
        case 'archiviste_voix':
            _portraitArchiviste(ctx, w, h, t, params);
            break;
        case 'avantgarde':
        case 'avantgarde_voix':
            _portraitAvantgarde(ctx, w, h, t, params);
            break;
        default:
            _portraitNarrateur(ctx, w, h, t);
            break;
    }
}
