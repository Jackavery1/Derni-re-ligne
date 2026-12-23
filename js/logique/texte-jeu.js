/** Écriture de texte dans l'interface, accents compris. */

export function definirTexteUi(element, texte) {
    if (!element) return;
    element.textContent = texte == null ? '' : String(texte);
}
