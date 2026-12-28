/** Grand message posé sur le plateau : début d'étape, objectif atteint, gardien vaincu. */
import { store } from '../etat/store-jeu.js';
import { annoncer } from './annonces.js';

/** @type {ReturnType<typeof setTimeout> | undefined} */
let _minuterie;

/**
 * @param {{ titre: string, texte?: string, dureeMs: number, fige?: boolean, victoire?: boolean }} message
 *   `fige` : les pièces attendent que le message s'efface.
 */
export function afficherIntertitre({ titre, texte = '', dureeMs, fige = false, victoire = false }) {
    if (typeof document === 'undefined') return;
    const zone = document.getElementById('intertitre-jeu');
    const elTitre = document.getElementById('intertitre-titre');
    const elTexte = document.getElementById('intertitre-texte');
    if (!zone || !elTitre || !elTexte) return;
    if (fige && !(/** @type {any} */ (globalThis).__NEO_SILENT_NOTIFS__))
        store.gelRestant = dureeMs;
    elTitre.textContent = titre;
    elTexte.textContent = texte;
    zone.classList.toggle('intertitre-victoire', victoire);
    zone.classList.remove('visible');
    void zone.offsetWidth;
    zone.classList.add('visible');
    clearTimeout(_minuterie);
    _minuterie = setTimeout(masquerIntertitre, dureeMs);
    annoncer(texte ? `${titre}. ${texte}` : titre);
}

export function masquerIntertitre() {
    if (typeof document === 'undefined') return;
    document.getElementById('intertitre-jeu')?.classList.remove('visible');
}
