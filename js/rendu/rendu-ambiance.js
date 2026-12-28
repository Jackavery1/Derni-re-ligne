import { hauteurCss, largeurCss } from '../logique/canvas-net.js';
import { CONFIG } from '../config/config-jeu.js';
import { BIOMES } from '../config/biomes.js';
import {
    dessinerFondCosmos,
    dessinerFondCyber,
    dessinerFondDesert,
    dessinerFondForet,
    dessinerFondFuochi,
    dessinerFondGlace,
    dessinerFondLave,
    dessinerFondOcean,
} from './rendu-ambiance-fonds.js';
import {
    dessinerFlickerTrame,
    dessinerFondTrame,
    dessinerLigneEclipse,
} from './rendu-ambiance-histoire.js';
import {
    obtenirBiomeActif,
    obtenirEffetsReduits,
    obtenirCanvasPlateau,
    obtenirCtx,
} from '../etat/store-jeu.js';
import {
    dessinerParticulesAmbiance,
    initParticulesAmbiance,
    mettreAJourParticulesAmbiance,
} from './rendu-ambiance-particules.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';

function dessinerGrille() {
    const ctx = obtenirCtx();
    ctx.save();
    ctx.strokeStyle = BIOMES[obtenirBiomeActif()]?.grilleCoul ?? 'rgba(255,255,255,0.038)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    const colonneMilieu = CONFIG.colonnes / 2;
    for (let c = 0; c <= CONFIG.colonnes; c++) {
        if (Number.isInteger(colonneMilieu) && c === colonneMilieu) continue;
        ctx.moveTo(c * CONFIG.taille, 0);
        ctx.lineTo(c * CONFIG.taille, CONFIG.lignes * CONFIG.taille);
    }
    for (let l = 0; l <= CONFIG.lignes; l++) {
        ctx.moveTo(0, l * CONFIG.taille);
        ctx.lineTo(CONFIG.colonnes * CONFIG.taille, l * CONFIG.taille);
    }
    ctx.stroke();
    ctx.restore();
}

const FONDS_ANIMES = {
    lave: dessinerFondLave,
    ocean: dessinerFondOcean,
    foret: dessinerFondForet,
    glace: dessinerFondGlace,
    desert: dessinerFondDesert,
    cyber: dessinerFondCyber,
    fuochi: dessinerFondFuochi,
    cosmos: dessinerFondCosmos,
};

/** Le fond bouge lentement : 12 dessins par seconde suffisent, le jeu recopie l'image entre-temps. */
const INTERVALLE_FOND_MS = 80;
/** @type {HTMLCanvasElement | null} */
let _imageFond = null;
let _cleFond = '';
let _instantFond = -Infinity;

function obtenirImageFond(canvas) {
    const biome = obtenirBiomeActif();
    const anime = obtenirEffetsReduits() ? null : FONDS_ANIMES[biome];
    const cle = `${biome}|${canvas.width}x${canvas.height}|${Boolean(anime)}`;
    const maintenant = performance.now();
    const perime = anime && maintenant - _instantFond >= INTERVALLE_FOND_MS;
    if (_imageFond && cle === _cleFond && !perime) return _imageFond;

    _imageFond ??= document.createElement('canvas');
    if (_imageFond.width !== canvas.width) _imageFond.width = canvas.width;
    if (_imageFond.height !== canvas.height) _imageFond.height = canvas.height;
    _cleFond = cle;
    _instantFond = maintenant;

    const w = largeurCss(canvas);
    const h = hauteurCss(canvas);
    const ctx = _imageFond.getContext('2d');
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, BIOMES[biome].fondCiel);
    grad.addColorStop(1, BIOMES[biome].fondSol);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    anime?.(ctx, w, h, maintenant / 1000);
    return _imageFond;
}

export function dessinerFondBiome() {
    const ctx = obtenirCtx();
    const canvas = obtenirCanvasPlateau();
    if (!ctx || !canvas) return;

    ctx.drawImage(obtenirImageFond(canvas), 0, 0, largeurCss(canvas), hauteurCss(canvas));

    dessinerParticulesAmbiance();
    dessinerGrille();

    if (modeHistoireEnCours() && BIOMES[obtenirBiomeActif()]?.mecaniqueSpeciale === 'eclipse') {
        dessinerLigneEclipse();
    }
    if (modeHistoireEnCours() && BIOMES[obtenirBiomeActif()]?.mecaniqueSpeciale === 'trame') {
        dessinerFondTrame();
        dessinerFlickerTrame();
    }
}

export { initParticulesAmbiance, mettreAJourParticulesAmbiance };
