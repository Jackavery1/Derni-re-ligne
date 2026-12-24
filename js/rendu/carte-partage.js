/** Image de fin de partie à partager : ROBO, les chiffres et l'avis du Terminal. */
import { t } from '../i18n/langue.js';
import { dessinerRobo } from './rendu-robo.js';
import { rectArrondiPortrait } from './portraits-cutscene-utils.js';

export const LARGEUR_CARTE = 1080;
export const HAUTEUR_CARTE = 1350;

const COULEURS_TITRE = [
    '#ff1f6b',
    '#ff7a00',
    '#ffe600',
    '#00ff7b',
    '#00e5c8',
    '#ff7a00',
    '#ffe600',
    '#b400ff',
];
const POLICES = ['24px "Press Start 2P"', '700 24px Orbitron', '600 24px Rajdhani'];

/**
 * @typedef {object} DonneesPartage
 * @property {boolean} victoire
 * @property {boolean} record
 * @property {string} lieu nom du monde
 * @property {string} mode
 * @property {string} score
 * @property {string} lignes
 * @property {string} temps
 * @property {string} phrase
 */

/** Découpe un texte pour qu'il tienne en largeur. */
export function couperEnLignes(ctx, texte, largeurMax) {
    const lignes = [];
    let courante = '';
    for (const mot of texte.split(' ')) {
        const essai = courante ? `${courante} ${mot}` : mot;
        if (courante && ctx.measureText(essai).width > largeurMax) {
            lignes.push(courante);
            courante = mot;
        } else {
            courante = essai;
        }
    }
    if (courante) lignes.push(courante);
    return lignes;
}

function _dessinerTitre(ctx) {
    ctx.textAlign = 'left';
    ctx.font = '72px "Press Start 2P", monospace';
    const lettres = [...'DERNIERE'];
    const pas = 84;
    let x = (LARGEUR_CARTE - lettres.length * pas) / 2 + 6;
    lettres.forEach((lettre, i) => {
        ctx.fillStyle = COULEURS_TITRE[i];
        ctx.fillText(lettre, x, 160);
        x += pas;
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00f5ff';
    ctx.font = '88px "Press Start 2P", monospace';
    ctx.fillText('LIGNE', LARGEUR_CARTE / 2, 270);
}

/** La ligne au trou ; elle est complète en cas de victoire. */
function _dessinerLigne(ctx, victoire) {
    const t = 92;
    const x0 = (LARGEUR_CARTE - t * 10) / 2;
    for (let c = 0; c < 10; c++) {
        const x = x0 + c * t;
        if (c === 6 && !victoire) {
            ctx.strokeStyle = '#ff2d78';
            ctx.lineWidth = 5;
            ctx.setLineDash([14, 10]);
            ctx.strokeRect(x + 6, 786, t - 12, t - 12);
            ctx.setLineDash([]);
            continue;
        }
        ctx.fillStyle = c === 6 ? '#ff2d78' : '#12b7d4';
        ctx.fillRect(x + 3, 783, t - 6, t - 6);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x + 3, 783, t - 6, 12);
    }
}

function _dessinerChiffres(ctx, donnees) {
    const cases = [
        [t('SCORE'), donnees.score, '#ffe600'],
        [t('LIGNES'), donnees.lignes, '#00f5ff'],
        [t('TEMPS'), donnees.temps, '#00ff88'],
    ];
    cases.forEach(([libelle, valeur, couleur], i) => {
        const x = 220 + i * 320;
        ctx.fillStyle = '#a9b3d6';
        ctx.font = '600 34px Rajdhani, sans-serif';
        ctx.fillText(libelle, x, 960);
        ctx.fillStyle = couleur;
        ctx.font = '700 58px Orbitron, sans-serif';
        ctx.fillText(valeur, x, 1026, 300);
    });
}

function _dessinerAvisTerminal(ctx, phrase) {
    ctx.fillStyle = '#03180c';
    ctx.strokeStyle = '#3dff86';
    ctx.lineWidth = 4;
    rectArrondiPortrait(ctx, 80, 1080, LARGEUR_CARTE - 160, 200, 18);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3dff86';
    ctx.font = '700 28px Orbitron, sans-serif';
    ctx.fillText(t('LE TERMINAL'), 116, 1132);
    ctx.font = '600 42px Rajdhani, sans-serif';
    couperEnLignes(ctx, phrase, LARGEUR_CARTE - 232).forEach((ligne, i) =>
        ctx.fillText(ligne, 116, 1188 + i * 50)
    );
    ctx.textAlign = 'center';
}

/** @param {CanvasRenderingContext2D} ctx @param {DonneesPartage} donnees */
export function dessinerCartePartage(ctx, donnees) {
    const fond = ctx.createLinearGradient(0, 0, 0, HAUTEUR_CARTE);
    fond.addColorStop(0, '#08081a');
    fond.addColorStop(1, '#1b0f3a');
    ctx.fillStyle = fond;
    ctx.fillRect(0, 0, LARGEUR_CARTE, HAUTEUR_CARTE);

    _dessinerTitre(ctx);

    const robo = document.createElement('canvas');
    robo.width = 360;
    robo.height = 450;
    const ctxRobo = robo.getContext('2d');
    if (ctxRobo) {
        const humeur = donnees.record ? 'excite' : donnees.victoire ? 'content' : 'triste';
        dessinerRobo(ctxRobo, 360, 450, humeur, 1.2, {
            fondTransparent: true,
            couronne: donnees.record,
        });
        ctx.drawImage(robo, 110, 318);
    }

    ctx.textAlign = 'center';
    const titre = donnees.record
        ? t('NOUVEAU RECORD')
        : donnees.victoire
          ? t('VICTOIRE')
          : t('PRESQUE !');
    ctx.fillStyle = donnees.record ? '#ffe600' : donnees.victoire ? '#00ff88' : '#ff5a98';
    ctx.font = '700 56px Orbitron, sans-serif';
    ctx.fillText(titre, 730, 500, 540);
    ctx.fillStyle = '#e6ecf7';
    ctx.font = '700 40px Orbitron, sans-serif';
    ctx.fillText(donnees.lieu, 730, 580, 540);
    ctx.fillStyle = '#a9b3d6';
    ctx.font = '600 36px Rajdhani, sans-serif';
    ctx.fillText(donnees.mode, 730, 636, 540);

    _dessinerLigne(ctx, donnees.victoire);
    _dessinerChiffres(ctx, donnees);
    _dessinerAvisTerminal(ctx, donnees.phrase);
}

/** @param {DonneesPartage} donnees @returns {Promise<Blob | null>} */
export async function creerImagePartage(donnees) {
    // Sans les polices du jeu, le canvas écrirait avec celles du navigateur.
    await Promise.all(POLICES.map((p) => document.fonts?.load(p))).catch(() => {});
    const canvas = document.createElement('canvas');
    canvas.width = LARGEUR_CARTE;
    canvas.height = HAUTEUR_CARTE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    dessinerCartePartage(ctx, donnees);
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
