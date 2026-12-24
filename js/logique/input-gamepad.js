/** Manette : elle pilote le jeu solo comme le clavier, répétition comprise. */
import { obtenirTouches } from './touches-config.js';
import { etat, touchesActives } from '../etat/store-jeu.js';
import { reinitialiserDas } from './piece-jeu.js';

const SEUIL_STICK = 0.45;
const BOUTON_PAUSE = 9;

/** @type {Record<string, boolean>} */
const _appuis = {};

/** Première manette branchée : la place 0 peut rester vide. */
function _manette() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return null;
    return [...navigator.getGamepads()].find(Boolean) ?? null;
}

/** @param {string} nom @param {boolean} appuye @returns {boolean} vrai au moment de l'appui */
function _vientDAppuyer(nom, appuye) {
    const nouveau = appuye && !_appuis[nom];
    _appuis[nom] = appuye;
    return nouveau;
}

/** Une direction gardée se répète comme une touche du clavier. */
function _suivreDirection(code, appuye, action) {
    const nom = `direction:${code}`;
    const tenue = _appuis[nom] === true;
    if (_vientDAppuyer(nom, appuye)) {
        touchesActives[code] = true;
        reinitialiserDas(code);
        action?.();
    } else if (tenue && !appuye) {
        delete touchesActives[code];
        reinitialiserDas(code);
    }
}

/** @param {() => ReturnType<typeof import('./actions-jeu.js').obtenirActions>} obtenirActions */
export function mettreAJourGamepad(obtenirActions) {
    const manette = _manette();
    if (!manette) return;

    const actions = obtenirActions();
    const touches = obtenirTouches();
    const appuye = (/** @type {number} */ i) => manette.buttons[i]?.pressed === true;
    const [axeX = 0, axeY = 0] = manette.axes;

    _suivreDirection(touches.gauche, appuye(14) || axeX <= -SEUIL_STICK, actions.deplacerGauche);
    _suivreDirection(touches.droite, appuye(15) || axeX >= SEUIL_STICK, actions.deplacerDroite);
    _suivreDirection(touches.bas, appuye(13) || axeY >= SEUIL_STICK, actions.deplacerBas);

    const tourner = (/** @type {number} */ sens) => () => {
        if (!etat.pieceActuelle?.reliqueForme) actions.tourner?.(sens);
    };
    /** @type {[number, (() => void) | undefined][]} */
    const boutons = [
        [0, actions.chuteRapide],
        [1, actions.utiliserReserve],
        [2, tourner(-1)],
        [3, tourner(1)],
        [12, tourner(1)],
        [BOUTON_PAUSE, actions.basculerPause],
    ];
    for (const [i, action] of boutons) {
        if (_vientDAppuyer(`bouton:${i}`, appuye(i))) action?.();
    }
}

/** En pause, seul Start répond : il relance la partie. */
export function reprendreALaManette(obtenirActions) {
    const manette = _manette();
    if (!manette) return;
    const start = manette.buttons[BOUTON_PAUSE]?.pressed === true;
    if (_vientDAppuyer(`bouton:${BOUTON_PAUSE}`, start)) obtenirActions().basculerPause?.();
}
