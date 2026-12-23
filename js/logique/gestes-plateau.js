/** Gestes au doigt sur le plateau : glisser déplace case par case, toucher tourne, lancer vers le haut lâche. */
import { modeArchiEnCours, modeCoopEnCours } from '../etat/registre-modes.js';

/**
 * @typedef {object} ActionsGestes
 * @property {() => void} gauche
 * @property {() => void} droite
 * @property {() => void} bas
 * @property {() => void} chute
 * @property {() => void} tourner
 */

const COLONNES = 10;
const PAS_MIN = 16;
const PAS_MAX = 36;
const SEUIL_AXE = 12;
const SEUIL_CHUTE = 40;

/** @type {{ solo: ActionsGestes | null, archi: ActionsGestes | null }} */
const actionsParMode = { solo: null, archi: null };

/** @param {'solo' | 'archi'} mode @param {ActionsGestes} actions */
export function definirActionsGestes(mode, actions) {
    actionsParMode[mode] = actions;
}

/** À deux joueurs, le plateau est partagé : seuls les boutons de chacun comptent. */
function actionsCourantes() {
    if (modeArchiEnCours()) return actionsParMode.archi;
    if (modeCoopEnCours()) return null;
    return actionsParMode.solo;
}

/** @param {HTMLElement} plateau */
export function attacherGestesPlateau(plateau) {
    /** @type {{ x: number, y: number, ancre: number, axe: 'x' | 'y' | null, pas: number } | null} */
    let geste = null;
    let aGlisse = false;

    /** @param {number} position @param {() => void} avant @param {() => void} arriere */
    const avancer = (position, avant, arriere) => {
        if (!geste) return;
        while (position - geste.ancre >= geste.pas) {
            geste.ancre += geste.pas;
            avant();
        }
        while (geste.ancre - position >= geste.pas) {
            geste.ancre -= geste.pas;
            arriere();
        }
    };

    const debut = (/** @type {TouchEvent} */ e) => {
        aGlisse = false;
        const { clientX: x, clientY: y } = e.touches[0];
        const caseLargeur = plateau.getBoundingClientRect().width / COLONNES;
        const pas = Math.max(PAS_MIN, Math.min(PAS_MAX, caseLargeur));
        geste = { x, y, ancre: x, axe: null, pas };
    };

    const deplacement = (/** @type {TouchEvent} */ e) => {
        const actions = actionsCourantes();
        if (!geste || !actions) return;
        const { clientX: x, clientY: y } = e.touches[0];
        const dx = Math.abs(x - geste.x);
        const dy = Math.abs(y - geste.y);
        if (!geste.axe) {
            if (Math.max(dx, dy) < SEUIL_AXE) return;
            aGlisse = true;
            geste.axe = dx >= dy ? 'x' : 'y';
            geste.ancre = geste.axe === 'x' ? geste.x : geste.y;
        }
        if (geste.axe === 'x') avancer(x, actions.droite, actions.gauche);
        else if (y > geste.ancre) avancer(y, actions.bas, () => {});
    };

    const fin = (/** @type {TouchEvent} */ e) => {
        const actions = actionsCourantes();
        const monte = geste ? geste.y - e.changedTouches[0].clientY : 0;
        const vertical = geste?.axe === 'y';
        geste = null;
        if (vertical && monte > SEUIL_CHUTE) actions?.chute();
    };

    plateau.addEventListener('touchstart', debut, { passive: true });
    plateau.addEventListener('touchmove', deplacement, { passive: true });
    plateau.addEventListener('touchend', fin, { passive: true });
    plateau.addEventListener('touchcancel', () => (geste = null), { passive: true });
    plateau.addEventListener('click', () => {
        if (!aGlisse) actionsCourantes()?.tourner();
        aGlisse = false;
    });
}
