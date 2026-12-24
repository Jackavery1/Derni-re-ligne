/**
 * Un monde se joue en étapes enchaînées, sans dialogue entre elles : échauffement, partie
 * abandonnée, puis un défi ou une marée. L'étape atteinte est gardée après une défaite.
 */
import { etat, store } from '../etat/store-jeu.js';
import { ecouter, emettre } from '../etat/bus-jeu.js';
import { CONFIG } from '../config/config-jeu.js';
import { obtenirEtatHistoirePersiste, persisterEtatHistoire } from '../histoire/histoire-etat.js';
import { reinitialiserMatricesRouille } from '../histoire/mecaniques-histoire-rouille.js';
import { creerPlateau } from './piece-jeu.js';
import { demarrerMission } from './mission-monde.js';
import { monterInterferences } from './sections-musique.js';

/** Rangées de marée qui gardent le même trou : de quoi creuser un puits et en profiter. */
const RANGEES_PAR_TROU = 3;

let _branche = false;

/** @param {string} mondeId @param {number} nbEtapes */
export function etapeAtteinte(mondeId, nbEtapes) {
    const etape = obtenirEtatHistoirePersiste().etapesAtteintes?.[mondeId] ?? 0;
    return etape > 0 && etape < nbEtapes ? etape : 0;
}

/** @param {string} mondeId */
export function oublierEtapeAtteinte(mondeId) {
    const etatHist = obtenirEtatHistoirePersiste();
    if (!etatHist.etapesAtteintes?.[mondeId]) return;
    delete etatHist.etapesAtteintes[mondeId];
    persisterEtatHistoire(etatHist);
}

/** @param {string} mondeId @param {number} etape */
function _garderEtape(mondeId, etape) {
    const etatHist = obtenirEtatHistoirePersiste();
    if (!etatHist.etapesAtteintes) etatHist.etapesAtteintes = {};
    etatHist.etapesAtteintes[mondeId] = etape;
    persisterEtatHistoire(etatHist);
}

/** Part du monde déjà faite (0 à 1), toutes étapes comprises : elle règle la vitesse. @param {any} suivi */
export function fractionMonde(suivi) {
    const faite = Math.min(1, suivi.lignesEffacees / Math.max(1, suivi.lignesObjectif));
    const etapes = suivi.config?.etapes;
    if (!etapes?.length) return faite;
    const total = etapes.reduce((somme, e) => somme + e.lignes, 0);
    const avant = etapes.slice(0, suivi.etape).reduce((somme, e) => somme + e.lignes, 0);
    return (avant + faite * etapes[suivi.etape].lignes) / total;
}

/** Règle le suivi sur une étape, sans toucher au plateau. @param {any} suivi @param {number} etape */
export function reglerEtape(suivi, etape) {
    const config = suivi.config.etapes[etape];
    suivi.etape = etape;
    suivi.lignesEffacees = 0;
    suivi.lignesObjectif = config.lignes;
    suivi.maree = config.maree ? { intervalle: config.maree, reste: config.maree } : null;
}

/** Ouvre l'étape suivante sur une grille vide. @param {any} suivi @returns {boolean} false à la dernière */
export function passerEtapeSuivante(suivi) {
    const etapes = suivi.config?.etapes;
    if (!etapes || suivi.etape >= etapes.length - 1) return false;

    reglerEtape(suivi, suivi.etape + 1);
    _garderEtape(suivi.mondeId, suivi.etape);
    etat.plateau = creerPlateau();
    reinitialiserMatricesRouille();
    demarrerMission();
    emettre('monde:etape', { mondeId: suivi.mondeId, etape: suivi.etape });
    return true;
}

let _trou = 0;
let _montees = 0;

function _surPiecePosee({ type }) {
    if (type !== 'verrou') return;
    const suivi = store.histoire.difficulte;
    if (!suivi?.actif || !suivi.maree || suivi.victoireDeclenchee) return;

    suivi.maree.reste--;
    if (suivi.maree.reste <= 0) {
        suivi.maree.reste = suivi.maree.intervalle;
        if (_montees % RANGEES_PAR_TROU === 0) {
            _trou = Math.floor(Math.random() * CONFIG.colonnes);
        }
        _montees++;
        monterInterferences(1, _trou);
    }
    emettre('maree:compte', { reste: suivi.maree.reste });
}

/** À appeler au début de chaque partie de campagne. */
export function initialiserEtapes() {
    _montees = 0;
    if (_branche) return;
    _branche = true;
    ecouter('piece:son', _surPiecePosee);
}

/** @internal tests */
export function _reinitialiserEtapesPourTests() {
    _branche = false;
    _montees = 0;
}
