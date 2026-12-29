/** Modes de difficulté de la campagne : un seul endroit pour tous les réglages. */
import { t } from '../i18n/langue.js';
import { CONFIG } from '../config/config-jeu.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { lireStockage, ecrireStockage } from '../io/progression-stockage.js';

const CLE_MODE = 'derniereLigne_modeDifficulte';
export const MODE_DIFFICULTE_DEFAUT = 'moyen';

/**
 * @typedef {object} ModeDifficulte
 * @property {string} id
 * @property {string} nom
 * @property {string} description
 * @property {number} lignes multiplicateur de l'objectif de lignes
 * @property {number} palier décalage du palier de vitesse
 * @property {number} [palierMax] dernier palier atteignable, pour les mondes déjà rapides
 * @property {number} plancherMs vitesse de chute la plus rapide autorisée
 * @property {number} lockDelayMs temps pour glisser une pièce posée
 * @property {number} pvBoss multiplicateur des points de vie des gardiens
 * @property {number} intervalleBoss multiplicateur du temps entre deux attaques
 * @property {number} surtension multiplicateur de gravité pendant le refrain
 * @property {number} interferences rangées montantes à chaque refrain
 * @property {number} apercus nombre de pièces suivantes visibles
 * @property {boolean} fantome pièce fantôme affichée
 */

/** @type {Record<string, ModeDifficulte>} */
export const MODES_DIFFICULTE = {
    facile: {
        id: 'facile',
        nom: t('FACILE'),
        description: t("Pour suivre l'histoire. Robo a un coussin."),
        lignes: 1,
        palier: 0,
        plancherMs: 120,
        lockDelayMs: 500,
        pvBoss: 1,
        intervalleBoss: 1,
        surtension: 1.15,
        interferences: 0,
        apercus: 3,
        fantome: true,
    },
    moyen: {
        id: 'moyen',
        nom: t('MOYEN'),
        description: t('Le voyage normal. La musique accélère, les pièces aussi.'),
        lignes: 1.6,
        palier: 2,
        palierMax: 13,
        plancherMs: 100,
        lockDelayMs: 500,
        pvBoss: 1.4,
        intervalleBoss: 0.85,
        surtension: 1.25,
        interferences: 1,
        apercus: 3,
        fantome: true,
    },
    dur: {
        id: 'dur',
        nom: t('DUR'),
        description: t('Le Terminal vous a prévenu. Il préviendra encore.'),
        lignes: 2,
        palier: 4,
        palierMax: 13,
        plancherMs: 80,
        lockDelayMs: 420,
        pvBoss: 1.8,
        intervalleBoss: 0.7,
        surtension: 1.35,
        interferences: 2,
        apercus: 2,
        fantome: true,
    },
    hardcore: {
        id: 'hardcore',
        nom: t('HARDCORE'),
        description: t('Une seule pièce annoncée, aucun guide au sol. Le Terminal décline.'),
        lignes: 2.5,
        palier: 6,
        plancherMs: 60,
        lockDelayMs: 330,
        pvBoss: 2.2,
        intervalleBoss: 0.55,
        surtension: 1.5,
        interferences: 3,
        apercus: 1,
        fantome: false,
    },
};

export const ORDRE_MODES_DIFFICULTE = ['facile', 'moyen', 'dur', 'hardcore'];

/** Mode gardé en mémoire si le navigateur refuse le stockage (navigation privée). */
let _modeEnMemoire = MODE_DIFFICULTE_DEFAUT;

/** @returns {ModeDifficulte} */
export function modeDifficulte() {
    const id = lireStockage(CLE_MODE, _modeEnMemoire);
    return MODES_DIFFICULTE[Object.hasOwn(MODES_DIFFICULTE, id) ? id : MODE_DIFFICULTE_DEFAUT];
}

/** @param {string} id */
export function definirModeDifficulte(id) {
    if (!Object.hasOwn(MODES_DIFFICULTE, id)) return false;
    _modeEnMemoire = id;
    ecrireStockage(CLE_MODE, id);
    return true;
}

/** Temps accordé pour glisser une pièce posée (mode choisi en campagne, réglage fixe ailleurs). */
export function delaiVerrouillageMs() {
    return modeHistoireEnCours() ? modeDifficulte().lockDelayMs : CONFIG.lockDelay;
}

/** @param {number} lignesDeBase */
export function lignesSelonMode(lignesDeBase) {
    return Math.round(lignesDeBase * modeDifficulte().lignes);
}

function _defiSelonMode(defi) {
    if (defi?.type !== 'pieces_max') return defi;
    return { ...defi, valeur: lignesSelonMode(defi.valeur ?? 0) };
}

/**
 * Réglages d'un monde pour le mode choisi. Le monde zen ne bouge jamais.
 * @param {any} config
 */
export function adapterConfigMonde(config) {
    if (!config || config.zen) return config;
    const etapes = config.etapes?.map((/** @type {any} */ e) => ({
        ...e,
        lignes: lignesSelonMode(e.lignes),
        ...(e.maree ? { maree: Math.max(5, e.maree - modeDifficulte().palier / 2) } : {}),
    }));
    const base = config.objectifLignes ? lignesSelonMode(config.objectifLignes) : undefined;
    return {
        ...config,
        etapes,
        objectifLignes: etapes
            ? etapes.reduce((/** @type {number} */ total, e) => total + e.lignes, 0)
            : base,
        etoile2: _defiSelonMode(config.etoile2),
        etoile3: _defiSelonMode(config.etoile3),
    };
}

/**
 * Copie d'un gardien aux points de vie et au rythme du mode choisi.
 * @param {any} boss
 */
export function adapterBoss(boss) {
    const mode = modeDifficulte();
    const pv = (/** @type {number} */ valeur) => Math.round(valeur * mode.pvBoss);
    return {
        ...boss,
        pvMax: pv(boss.pvMax),
        attaqueIntervalleMs: Math.round((boss.attaqueIntervalleMs ?? 15000) * mode.intervalleBoss),
        phases: boss.phases?.map((phase) =>
            phase.pvSeuil == null ? phase : { ...phase, pvSeuil: pv(phase.pvSeuil) }
        ),
    };
}
