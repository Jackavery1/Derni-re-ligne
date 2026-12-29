import { DIFFICULTE_MONDES, PALIERS_VITESSE_MS } from '../io/difficulte-mondes-chargement.js';
import { SEQUENCE_HISTOIRE } from '../histoire/histoire-donnees-exports.js';
import { seuilCompletion } from '../histoire/histoire-mondes.js';
import { adapterConfigMonde, modeDifficulte } from './mode-difficulte.js';
import { etapeAtteinte, fractionMonde, reglerEtape } from './etapes-monde.js';
import { emettre } from '../etat/bus-jeu.js';
import { store } from '../etat/store-jeu.js';
import { logger } from '../io/logger.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';

export function creerEtatDifficulteVide() {
    return {
        actif: false,
        mondeId: null,
        palierCourant: 5,
        lignesObjectif: 10,
        lignesEffacees: 0,
        /** Étape en cours (0 = la première) et reprise après une défaite. */
        etape: 0,
        reprise: false,
        /** @type {{ intervalle: number, reste: number } | null} */
        maree: null,
        vaguesAppliquees: /** @type {number[]} */ ([]),
        phasesBossAppliquees: /** @type {number[]} */ ([]),
        suiviEtoiles: {
            topout: false,
            comboMax: 0,
            tetris: 0,
            triples: 0,
            pieces: 0,
        },
        palierEnAttente: /** @type {number | null} */ (null),
        zen: false,
        boss: false,
        victoireDeclenchee: false,
        ecouteurSurtension: /** @type {(() => void) | null} */ (null),
        config: null,
        /** @type {(import('../config/mission-config.js').MissionMonde & { progres: number, accomplie: boolean, dossier: boolean }) | null} */
        mission: null,
    };
}

/** @param {string} mondeId */
export function configDifficultePourMonde(mondeId) {
    const cfg = DIFFICULTE_MONDES[mondeId];
    if (cfg) return adapterConfigMonde(cfg);
    const monde = SEQUENCE_HISTOIRE.find((m) => m.id === mondeId);
    const objectif = monde ? seuilCompletion(monde.biomeId) : 10;
    return {
        objectifLignes: objectif,
        profilVitesse: [{ a: 0, palier: 5 }],
        etoile2: null,
        etoile3: null,
    };
}

/** @param {number} palier @param {boolean} [zen] */
export function palierSelonMode(palier, zen = false) {
    if (zen) return palier;
    const dernier = Math.max(14, ...Object.keys(PALIERS_VITESSE_MS).map(Number));
    const mode = modeDifficulte();
    return Math.min(mode.palierMax ?? dernier, palier + mode.palier);
}

/** Vitesse prévue par le profil au point atteint ; note les vagues déjà passées. @param {any} d */
function palierALaFraction(d) {
    const fraction = fractionMonde(d);
    let palier = d.palierCourant;
    (d.config.profilVitesse ?? []).forEach((/** @type {any} */ vague, /** @type {number} */ i) => {
        if (vague.a > fraction) return;
        if (!d.vaguesAppliquees.includes(i)) d.vaguesAppliquees.push(i);
        palier = palierSelonMode(vague.palier, d.zen);
    });
    return palier;
}

/** @param {string} mondeId */
export function demarrerSuiviMonde(mondeId) {
    const config = configDifficultePourMonde(mondeId);
    const d = creerEtatDifficulteVide();
    d.actif = true;
    d.mondeId = mondeId;
    d.config = config;
    d.zen = !!config.zen;
    d.boss = !!config.boss;
    d.lignesObjectif = config.objectifLignes ?? 10;

    if (config.boss && config.phasePaliers?.length) {
        d.palierCourant = palierSelonMode(config.phasePaliers[0]);
        d.phasesBossAppliquees.push(0);
    } else if (config.profilVitesse?.length) {
        d.palierCourant = palierSelonMode(config.profilVitesse[0].palier, d.zen);
        d.vaguesAppliquees.push(0);
    }

    if (config.etapes?.length) {
        reglerEtape(d, etapeAtteinte(mondeId, config.etapes.length));
        d.reprise = d.etape > 0;
        d.palierCourant = palierALaFraction(d);
    }

    store.histoire.difficulte = d;
    store.multGraviteMusique = 1.0;
    store.surtensionActive = false;

    logger.debug('[difficulte] demarrerSuiviMonde', mondeId, 'P', d.palierCourant);
}

export function arreterSuiviMonde() {
    if (store.histoire.difficulte?.ecouteurSurtension) {
        store.histoire.difficulte.ecouteurSurtension();
        store.histoire.difficulte.ecouteurSurtension = null;
    }
    store.histoire.difficulte = null;
    store.multGraviteMusique = 1.0;
    store.surtensionActive = false;
    emettre('musique:section', { section: null, menace: 0, interferences: 0 });
}

export function suiviDifficulteActif() {
    return modeHistoireEnCours() && (store.histoire.difficulte?.actif ?? false);
}

/** Le monde est gagné, son bilan arrive : plus rien ne tombe et plus rien ne peut faire perdre. */
export function victoireEnCours() {
    if (!modeHistoireEnCours()) return false;
    const { actif, vaincu } = store.histoire.boss;
    return victoireObjectifDeclenchee() || Boolean(actif && vaincu);
}

export function victoireObjectifDeclenchee() {
    return store.histoire.difficulte?.victoireDeclenchee ?? false;
}

export function estMondeZenActif() {
    return store.histoire.difficulte?.zen ?? false;
}

export function obtenirSuiviDifficulte() {
    return store.histoire.difficulte;
}
