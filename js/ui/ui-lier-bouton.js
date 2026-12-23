const MARQUEUR = 'data-neo-btn-lie';

/**
 * Attache un handler click une seule fois (sûr après lazy-load de fragments HTML).
 * Seulement `click` : agir dès le lever du doigt changeait d'écran avant le clic, qui tombait
 * alors sur le bouton du nouvel écran placé au même endroit (par exemple RETOUR).
 * @param {Element | null} el
 * @param {EventListener} handler
 */
export function lierBoutonElement(el, handler) {
    if (!el || typeof el.addEventListener !== 'function' || el.hasAttribute(MARQUEUR)) return;
    el.setAttribute(MARQUEUR, '1');
    el.addEventListener('click', handler);
}

/**
 * @param {string} id
 * @param {EventListener} handler
 */
export function lierBouton(id, handler) {
    lierBoutonElement(document.getElementById(id), handler);
}

/**
 * @param {string} selecteur
 * @param {(el: HTMLElement) => void} pourChaque
 */
export function lierBoutonsSelecteur(selecteur, pourChaque) {
    document.querySelectorAll(selecteur).forEach((el) => {
        if (!(el instanceof HTMLElement)) return;
        lierBoutonElement(el, () => pourChaque(el));
    });
}
