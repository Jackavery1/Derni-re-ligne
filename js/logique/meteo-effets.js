import { majStatsMeteo } from '../achievements.js';
import {
    meteo,
    ETATS_METEO,
    CONFIG,
    METEO_BIOMES,
    depsMeteo,
    effacerTimeoutsMeteo,
    tirerProchainMeteo,
    nombreCellulesBarrageMeteo,
} from './meteo-etat.js';
import { cacherBanniereMeteo, mettreAJourIndicateurMeteo } from './meteo-ui.js';

/** Trois blocs de lave tombent dans une colonne libre. */
function _eruption({ plateau }) {
    const colsLibres = plateau[0].flatMap((v, c) => (v === 0 ? [c] : []));
    if (colsLibres.length === 0) return;
    const col = colsLibres[Math.floor(Math.random() * colsLibres.length)];
    for (let l = CONFIG.lignes - 1, poses = 0; l >= 0 && poses < 3; l--) {
        if (plateau[l][col] !== 0) continue;
        plateau[l][col] = METEO_BIOMES.lave.couleur;
        poses++;
    }
}

/** Tire quelques cases parmi celles qui conviennent. @param {(l: number, c: number) => boolean} convient */
function _tirerCases(ligneDepart, nombre, convient) {
    const cases = [];
    for (let y = ligneDepart; y < CONFIG.lignes; y++) {
        for (let x = 0; x < CONFIG.colonnes; x++) if (convient(y, x)) cases.push({ x, y });
    }
    return cases.sort(() => Math.random() - 0.5).slice(0, nombre);
}

function _germination({ plateau }) {
    const sousUnBloc = (l, c) => plateau[l][c] === 0 && plateau[l - 1][c] !== 0;
    for (const { x, y } of _tirerCases(1, 6, sousUnBloc)) {
        plateau[y][x] = METEO_BIOMES.foret.couleur;
    }
}

function _barrage({ plateau, niveau }) {
    const occupee = (l, c) => plateau[l][c] !== 0;
    const nombre = nombreCellulesBarrageMeteo(niveau ?? 1);
    for (const { x, y } of _tirerCases(Math.floor(CONFIG.lignes / 2), nombre, occupee)) {
        depsMeteo.creerParticulesExplosion(x, y, plateau[y][x]);
        plateau[y][x] = 0;
    }
}

/** @type {Record<string, (partie: any) => void>} */
const EFFETS = {
    acceleration: () => (meteo.facteurVitesse = 0.52),
    microgravite: () => (meteo.facteurVitesse = 3),
    courant: () => (meteo.decalageForce = 1),
    blizzard: () => (meteo.masquerPlateau = true),
    tempete: () => (meteo.masquerPiece = true),
    inversion: () => (meteo.controleInverse = true),
    eruption: _eruption,
    germination: _germination,
    barrage: _barrage,
};

function declencherEffetMeteo(evenement) {
    EFFETS[evenement.effet]?.(depsMeteo.obtenirEtat());
}

export function terminerEffetMeteo(evenement) {
    if (!evenement) return;
    majStatsMeteo(evenement.effet);
    switch (evenement.effet) {
        case 'acceleration':
        case 'microgravite':
            meteo.facteurVitesse = 1;
            break;
        case 'courant':
            meteo.decalageForce = 0;
            break;
        case 'blizzard':
            meteo.masquerPlateau = false;
            break;
        case 'tempete':
            meteo.masquerPiece = false;
            break;
        case 'inversion':
            meteo.controleInverse = false;
            break;
    }
    meteo.etat = ETATS_METEO.REPOS;
    meteo.evenementActuel = null;
    meteo.timerActif = 0;
    meteo.timerAlerte = 0;
    meteo.timerProchain = tirerProchainMeteo();
    effacerTimeoutsMeteo();
    cacherBanniereMeteo();
    mettreAJourIndicateurMeteo();
}

export { declencherEffetMeteo };
