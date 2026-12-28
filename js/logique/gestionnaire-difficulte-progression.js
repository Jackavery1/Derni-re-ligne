import { PALIERS_VITESSE_MS, VITESSE_PLANCHER_MS } from '../io/difficulte-mondes-chargement.js';
import { modeDifficulte } from './mode-difficulte.js';
import { store } from '../etat/store-jeu.js';
import { fractionMonde, passerEtapeSuivante } from './etapes-monde.js';
import { logger } from '../io/logger.js';
import { emettre, ecouter } from '../etat/bus-jeu.js';
import { obtenirSuiviDifficulte, palierSelonMode } from './gestionnaire-difficulte-etat.js';

const DUREE_VICTOIRE_OBJECTIF_MS = 2200;

export function vitesseHistoireMs() {
    const d = store.histoire.difficulte;
    if (!d?.actif) return PALIERS_VITESSE_MS[5];
    const palierMs = PALIERS_VITESSE_MS[d.palierCourant] ?? PALIERS_VITESSE_MS[5];
    const mult = store.multGraviteMusique || 1;
    const plancher = Math.min(VITESSE_PLANCHER_MS, modeDifficulte().plancherMs);
    const effective = Math.max(plancher, palierMs / mult);
    logger.debug('[difficulte] vitesse effective ms', effective, 'palier', d.palierCourant);
    return effective;
}

function planifierPalier(nouveauPalier) {
    const d = store.histoire.difficulte;
    if (!d?.actif || d.palierCourant === nouveauPalier) return;

    const appliquer = () => {
        const palierAvant = d.palierCourant;
        d.palierEnAttente = nouveauPalier;
        emettre('difficulte:vague', {
            palierAvant,
            palierApres: nouveauPalier,
            montee: nouveauPalier > palierAvant,
        });
        logger.debug('[difficulte] vague planifiee', palierAvant, '→', nouveauPalier);
    };

    if (store.surtensionActive) {
        if (d.ecouteurSurtension) {
            appliquer();
            return;
        }
        d.ecouteurSurtension = ecouter('musique:section', () => {
            d.ecouteurSurtension?.();
            d.ecouteurSurtension = null;
            appliquer();
        });
        return;
    }

    appliquer();
}

export function consommerPalierEnAttentePosePiece() {
    const d = store.histoire.difficulte;
    if (!d?.actif || d.palierEnAttente === null) return;

    d.palierCourant = d.palierEnAttente;
    d.palierEnAttente = null;
}

export function enregistrerPosePiece() {
    const d = store.histoire.difficulte;
    if (!d?.actif) return;
    d.suiviEtoiles.pieces++;
    consommerPalierEnAttentePosePiece();
}

/** Change de vitesse aux points prévus par le profil du monde. @param {any} d @param {any[]} vagues */
function _franchirVagues(d, vagues) {
    const fraction = fractionMonde(d);
    vagues.forEach((vague, i) => {
        if (i === 0 || fraction < vague.a || d.vaguesAppliquees.includes(i)) return;
        d.vaguesAppliquees.push(i);
        planifierPalier(palierSelonMode(vague.palier, d.zen));
    });
}

/**
 * @param {{ nbLignes?: number, estTetris?: boolean, combo?: number }} params
 */
export function enregistrerProgression(params) {
    const d = store.histoire.difficulte;
    if (!d?.actif || d.victoireDeclenchee) return;

    const { nbLignes = 0, estTetris = false, combo = 0 } = params;
    if (nbLignes <= 0) return;

    d.lignesEffacees += nbLignes;
    if (combo > d.suiviEtoiles.comboMax) d.suiviEtoiles.comboMax = combo;
    if (estTetris) d.suiviEtoiles.tetris++;
    if (nbLignes === 3) d.suiviEtoiles.triples++;

    const config = d.config;
    if (!config || config.boss) return;

    if (!d.zen && d.lignesEffacees >= d.lignesObjectif) {
        if (passerEtapeSuivante(d)) return;
        d.victoireDeclenchee = true;
        emettre('monde:objectif-atteint', { mondeId: d.mondeId });
        setTimeout(() => {
            import('./actions-jeu.js').then(({ obtenirActions }) => {
                obtenirActions().terminerPartie?.(true);
            });
        }, DUREE_VICTOIRE_OBJECTIF_MS);
        return;
    }
    _franchirVagues(d, config.profilVitesse ?? []);
}

/** @param {string} bossId @param {number} phaseIndex */
export function notifierPhaseBoss(bossId, phaseIndex) {
    const d = store.histoire.difficulte;
    if (!d?.actif || !d.boss) return;

    const paliers = d.config?.phasePaliers ?? [];
    if (phaseIndex <= 0 || phaseIndex >= paliers.length) return;
    if (d.phasesBossAppliquees.includes(phaseIndex)) return;

    d.phasesBossAppliquees.push(phaseIndex);
    planifierPalier(palierSelonMode(paliers[phaseIndex]));
    emettre('boss:phase', { bossId, phase: phaseIndex + 1 });
    logger.debug('[difficulte] boss:phase', bossId, phaseIndex + 1);
}

/** @param {string} bossId @param {number} pctRestant */
export function notifierPhaseBossParPv(bossId, pctRestant) {
    const d = store.histoire.difficulte;
    if (!d?.actif || !d.boss) return;
    if (pctRestant <= 25) notifierPhaseBoss(bossId, 2);
    else if (pctRestant <= 50) notifierPhaseBoss(bossId, 1);
}

export function enregistrerTopOut() {
    const d = obtenirSuiviDifficulte();
    if (!d?.actif) return;
    d.suiviEtoiles.topout = true;
}
