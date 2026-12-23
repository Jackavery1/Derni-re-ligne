import { obtenirDimensionsViewport } from './viewport-dimensions.js';
import { lireStockage, ecrireStockage } from '../io/progression-stockage.js';

const CLE_CONTROLES_TACTILES = 'derniereLigne_controlesTactiles';

function estEnvironnementTactileParDefaut() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const petitViewport = window.matchMedia('(max-width: 768px), (max-height: 600px)').matches;
    return coarse || petitViewport;
}

export function controlesTactilesActifs() {
    const pref = lireStockage(CLE_CONTROLES_TACTILES, '');
    if (pref === 'true') return true;
    if (pref === 'false') return false;
    return estEnvironnementTactileParDefaut();
}

export function definirControlesTactilesActifs(actif) {
    ecrireStockage(CLE_CONTROLES_TACTILES, actif ? 'true' : 'false');
    appliquerControlesTactilesDepuisStockage();
}

export function appliquerControlesTactilesDepuisStockage() {
    if (typeof document === 'undefined') return;
    document.body.classList.toggle('controles-tactiles-actifs', controlesTactilesActifs());
    document.body.dataset.controles = dispositionControles();
    document.documentElement?.style?.setProperty(
        '--controles-bas',
        `${encombrementControles().hauteurBas}px`
    );
}

/**
 * Où vont les boutons : sous le plateau en portrait, de chaque côté en paysage, téléphone comme tablette.
 * @returns {'aucun' | 'bas' | 'cotes'}
 */
export function dispositionControles() {
    if (!controlesTactilesActifs()) return 'aucun';
    const { largeur, hauteur } = obtenirDimensionsViewport();
    return largeur > hauteur ? 'cotes' : 'bas';
}

/** Place que les boutons prennent à l'écran (les mêmes seuils que `controles-tactiles.css`). */
export function encombrementControles() {
    const disposition = dispositionControles();
    const { largeur, hauteur } = obtenirDimensionsViewport();
    const tablette = largeur > 768 && hauteur > 600;
    return {
        hauteurBas: disposition === 'bas' ? (tablette ? 176 : 140) : 0,
        largeurCote: disposition === 'cotes' ? (tablette ? 108 : 66) : 0,
    };
}
