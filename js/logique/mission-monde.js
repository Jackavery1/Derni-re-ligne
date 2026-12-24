/** Suivi de la mission propre à chaque monde (campagne uniquement, jamais contre un gardien). */
import { CONFIG } from '../config/config-jeu.js';
import {
    COULEUR_DOSSIER,
    COULEUR_GRILLE_ABANDONNEE,
    lignesOffertes,
} from '../config/mission-config.js';
import { etat, store } from '../etat/store-jeu.js';
import { ecouter, emettre } from '../etat/bus-jeu.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { obtenirEtatHistoirePersiste, persisterEtatHistoire } from '../histoire/histoire-etat.js';
import { statsGlobales, sauvegarderStats } from '../achievements.js';
import { hauteurEmpilement } from './boss-attaques.js';

let _branche = false;

/** Pose les rangées de la partie abandonnée au bas du plateau. @param {string[]} grille */
export function poserGrilleAbandonnee(grille) {
    const depart = CONFIG.lignes - grille.length;
    grille.forEach((rangee, i) => {
        etat.plateau[depart + i] = [...rangee].map((c) => {
            if (c === 'D') return COULEUR_DOSSIER;
            return c === 'x' ? COULEUR_GRILLE_ABANDONNEE : 0;
        });
    });
}

/** Partie abandonnée du monde (elle ouvre une fiche) ou simple défi de l'étape en cours. */
function _missionDeLEtape(suivi) {
    if (suivi.boss) return { mission: null, dossier: false };
    const etape = suivi.config?.etapes?.[suivi.etape];
    if (!etape) return { mission: suivi.config?.mission, dossier: true };
    return etape.dossier
        ? { mission: suivi.config.mission, dossier: true }
        : { mission: etape.defi, dossier: false };
}

/** À appeler une fois le plateau vide créé et le suivi du monde démarré. */
export function demarrerMission() {
    _brancher();
    const suivi = modeHistoireEnCours() ? store.histoire.difficulte : null;
    if (!suivi) return;
    const { mission, dossier } = _missionDeLEtape(suivi);
    suivi.mission = mission ? { ...mission, dossier, progres: 0, accomplie: false } : null;
    if (mission?.grille) poserGrilleAbandonnee(mission.grille);
}

/** Mission en cours, ou null s'il n'y en a pas (ou plus) à faire. */
function _missionActive() {
    const suivi = modeHistoireEnCours() ? store.histoire.difficulte : null;
    if (!suivi?.mission || suivi.mission.accomplie || suivi.victoireDeclenchee) return null;
    return suivi.mission;
}

function _blocsRestants() {
    return etat.plateau.flat().filter((c) => c === COULEUR_DOSSIER).length;
}

function _avancer(mission, progres) {
    const avant = mission.progres;
    mission.progres = Math.min(mission.valeur, progres);
    if (mission.progres >= mission.valeur) _accomplir(mission);
    else if (mission.progres !== avant) {
        emettre('mission:progres', { avant, progres: mission.progres, valeur: mission.valeur });
    }
}

function _accomplir(mission) {
    const suivi = store.histoire.difficulte;
    mission.accomplie = true;

    // Il reste toujours une ligne à faire : c'est elle qui termine le monde.
    const avant = suivi.lignesObjectif;
    suivi.lignesObjectif = Math.max(suivi.lignesEffacees + 1, avant - lignesOffertes(avant));

    const etatHist = obtenirEtatHistoirePersiste();
    if (mission.dossier && !etatHist.dossiersClos.includes(suivi.mondeId)) {
        etatHist.dossiersClos.push(suivi.mondeId);
        persisterEtatHistoire(etatHist);
        statsGlobales.dossiersHistoire = [...etatHist.dossiersClos];
        sauvegarderStats();
    }
    emettre('mission:accomplie', {
        mondeId: suivi.mondeId,
        lignesOffertes: Math.max(0, avant - suivi.lignesObjectif),
        dossier: mission.dossier,
    });
}

function _surLignes({ nbSupprimees }) {
    const mission = _missionActive();
    if (!mission) return;
    if (mission.type === 'sauver') _avancer(mission, mission.valeur - _blocsRestants());
    else if (mission.type === 'multi' && nbSupprimees >= 2) _avancer(mission, mission.progres + 1);
    else if (mission.type === 'refrain' && store.surtensionActive) {
        _avancer(mission, mission.progres + nbSupprimees);
    }
}

function _surPiecePosee({ type }) {
    if (type !== 'verrou') return;
    const mission = _missionActive();
    if (mission?.type !== 'pile_basse') return;
    const basse = hauteurEmpilement(etat.plateau) <= CONFIG.lignes / 2;
    _avancer(mission, basse ? mission.progres + 1 : 0);
}

function _brancher() {
    if (_branche) return;
    _branche = true;
    ecouter('lignes:effacees', _surLignes);
    ecouter('piece:son', _surPiecePosee);
}

/** @internal tests */
export function _reinitialiserMissionPourTests() {
    _branche = false;
}
