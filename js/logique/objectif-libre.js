/** Objectif de lignes d'une partie libre : Sprint, Défi du jour, ou aucun (Sans fin). */
import { CONFIG } from '../config/config-jeu.js';
import { etat } from '../etat/store-jeu.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';

/** Le choix « Sprint » du Monde libre reste mémorisé : il ne doit rien changer à la campagne. */
export function sprintEnCours() {
    return etat.modeJeu === 'sprint' && !modeHistoireEnCours();
}

/** Défi de la partie en cours, ou `null`. */
export function defiEnCours() {
    return modeHistoireEnCours() ? null : etat.defiJour;
}

/** @returns {number} lignes à effacer pour gagner, 0 sans objectif */
export function objectifLignesLibre() {
    if (sprintEnCours()) return CONFIG.sprintLignes;
    return defiEnCours()?.objectifLignes ?? 0;
}
