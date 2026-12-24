import { obtenirTouches } from './touches-config.js';
import { etat, touchesActives } from '../etat/store-jeu.js';
import { reinitialiserDas } from './piece-jeu.js';
import { obtenirActions } from './actions-jeu.js';
import { partieSpecialiseeActive } from '../etat/registre-modes.js';
import { attacherRepetitionBouton } from './input-repetition.js';
import { annoncerPlateau } from '../ui/annonces.js';

function attacher(idBouton, action, avecRepetition = false) {
    attacherRepetitionBouton(document.getElementById(idBouton), action, avecRepetition);
}

/** Une relique a sa propre forme : elle ne tourne pas. @param {number} sens */
function tournerPiece(sens) {
    if (!etat.pieceActuelle?.reliqueForme) obtenirActions().tourner?.(sens);
}

/** Touches toujours valables, en plus de celles choisies dans les options. @type {Record<string, string>} */
const TOUCHES_FIXES = {
    KeyZ: 'tournerH',
    ShiftLeft: 'hold',
    ShiftRight: 'hold',
    Escape: 'pause',
};

/** @type {Record<string, () => void>} */
const ACTIONS_CLAVIER = {
    gauche: () => obtenirActions().deplacerGauche?.(),
    droite: () => obtenirActions().deplacerDroite?.(),
    bas: () => obtenirActions().deplacerBas?.(),
    tournerH: () => tournerPiece(1),
    tournerAH: () => tournerPiece(-1),
    chute: () => obtenirActions().chuteRapide?.(),
    hold: () => obtenirActions().utiliserReserve?.(),
    pause: () => obtenirActions().basculerPause?.(),
};

/** @param {Record<string, string>} touches @param {string} code */
function traiterToucheClavier(touches, code) {
    const choisie = Object.keys(ACTIONS_CLAVIER).find((nom) => touches[nom] === code);
    ACTIONS_CLAVIER[choisie ?? TOUCHES_FIXES[code]]?.();
}

let inputInitialise = false;

export function initialiserInput() {
    if (inputInitialise) return;
    inputInitialise = true;

    document.addEventListener('keydown', (e) => {
        if (partieSpecialiseeActive()) return;
        if (touchesActives[e.code]) return;
        touchesActives[e.code] = true;

        const touches = obtenirTouches();
        if ([touches.gauche, touches.droite, touches.bas].includes(e.code)) {
            reinitialiserDas(e.code);
        }

        if (e.code === touches.decrire && etat.estEnCours) annoncerPlateau();
        else traiterToucheClavier(touches, e.code);

        if (e.code === touches.chute) {
            e.preventDefault();
        }
    });

    document.addEventListener('keyup', (e) => {
        delete touchesActives[e.code];
        const touches = obtenirTouches();
        if ([touches.gauche, touches.droite, touches.bas].includes(e.code)) {
            reinitialiserDas(e.code);
        }
    });
}

/** Les boutons arrivent avec l'écran de partie, bien après le démarrage : on les branche à ce moment-là. */
export function attacherBoutonsTactiles() {
    const actions = () => obtenirActions();
    const tournerCw = () => tournerPiece(1);
    const tournerCcw = () => tournerPiece(-1);

    attacher('btn-gauche', () => actions().deplacerGauche?.(), true);
    attacher('btn-droite', () => actions().deplacerDroite?.(), true);
    attacher('btn-bas', () => actions().deplacerBas?.(), true);
    attacher('btn-rotation', tournerCw);
    attacher('btn-rotation-ccw', tournerCcw);
    attacher('btn-chute', () => actions().chuteRapide?.());
    attacher('btn-reserve', () => actions().utiliserReserve?.());

    attacher('btn-gauche-p', () => actions().deplacerGauche?.(), true);
    attacher('btn-droite-p', () => actions().deplacerDroite?.(), true);
    attacher('btn-bas-p', () => actions().deplacerBas?.(), true);
    attacher('btn-rotation-p', tournerCw);
    attacher('btn-rotation-ccw-p', tournerCcw);
    attacher('btn-chute-p', () => actions().chuteRapide?.());
    attacher('btn-reserve-p', () => actions().utiliserReserve?.());
}
