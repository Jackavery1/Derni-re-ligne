import { t } from '../i18n/langue.js';
import { TOUCHES_DEFAUT } from '../config/config-jeu.js';
import { lireStockage, ecrireStockage } from '../io/progression.js';

const CLE_STOCKAGE = 'derniereLigne_touches';

/** @typedef {typeof TOUCHES_DEFAUT} MappingTouches */

/** @type {(keyof MappingTouches)[]} */
export const ACTIONS_TOUCHES = [
    'gauche',
    'droite',
    'bas',
    'tournerH',
    'tournerAH',
    'chute',
    'hold',
    'pause',
    'decrire',
];

/** @type {Record<keyof MappingTouches, string>} */
export const LIBELLES_ACTIONS = {
    gauche: t('Gauche'),
    droite: t('Droite'),
    bas: t('Descendre'),
    tournerH: t('Tourner (horaire)'),
    tournerAH: t('Tourner (anti-horaire)'),
    chute: t('Chute rapide'),
    hold: t('Réserve'),
    pause: t('Pause'),
    decrire: t('Décrire le plateau (lecteur d’écran)'),
};

/** @returns {MappingTouches} */
export function obtenirTouches() {
    try {
        const raw = lireStockage(CLE_STOCKAGE, '');
        if (!raw) return { ...TOUCHES_DEFAUT };
        const parsed = JSON.parse(raw);
        return { ...TOUCHES_DEFAUT, ...parsed };
    } catch {
        return { ...TOUCHES_DEFAUT };
    }
}

/**
 * Donne une touche à une action. Si une autre action l'utilisait, les deux échangent leurs touches.
 * @param {keyof MappingTouches} action
 * @param {string} code
 */
export function attribuerTouche(action, code) {
    const touches = obtenirTouches();
    const autre = ACTIONS_TOUCHES.find((a) => a !== action && touches[a] === code);
    sauvegarderTouches({ [action]: code, ...(autre ? { [autre]: touches[action] } : {}) });
}

/** @param {Partial<MappingTouches>} touches */
export function sauvegarderTouches(touches) {
    const fusion = { ...obtenirTouches(), ...touches };
    ecrireStockage(CLE_STOCKAGE, JSON.stringify(fusion));
}

export function reinitialiserTouches() {
    ecrireStockage(CLE_STOCKAGE, '');
}

/** @param {string} code */
export function formaterCodeTouche(code) {
    const MAP = {
        ArrowLeft: '←',
        ArrowRight: '→',
        ArrowUp: '↑',
        ArrowDown: '↓',
        Space: t('ESPACE'),
        Escape: t('ÉCHAP'),
        ShiftLeft: '⇧ G',
        ShiftRight: '⇧ D',
    };
    if (MAP[code]) return MAP[code];
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    return code;
}
