import { t } from '../i18n/langue.js';
import { etat } from '../etat/store-jeu.js';
import { colonnesOccupees, decrirePlateau, nommerPiece } from './description-plateau.js';

/** Un même coup produit plusieurs messages : au-delà de ce délai, un nouveau coup commence. */
const FENETRE_MS = 120;

let _dernierMs = 0;
let _deplacement = false;

function _ecrire(texte) {
    const el = document.getElementById('annonce-jeu');
    if (el) el.textContent = texte;
}

/**
 * Lit un message aux lecteurs d'écran. Les messages d'un même coup s'ajoutent au lieu de
 * s'effacer : « Combo 2. 1 ligne effacée. Pièce T, colonnes 4 à 6 ».
 */
export function annoncer(texte) {
    const el = document.getElementById('annonce-jeu');
    if (!el) return;
    const maintenant = performance.now();
    const memeCoup = maintenant - _dernierMs < FENETRE_MS && !_deplacement && el.textContent;
    _dernierMs = maintenant;
    _deplacement = false;
    // Le HUD se rafraîchit parfois deux fois pour un même coup.
    if (memeCoup && el.textContent.includes(texte)) return;
    _ecrire(memeCoup ? `${el.textContent}. ${texte}` : texte);
}

/** @param {{ type: string, rotation?: number, x?: number, reliqueForme?: number[][] } | null | undefined} piece */
export function annoncerPieceActive(piece) {
    if (!piece) return;
    const colonnes = colonnesOccupees(piece);
    if (colonnes) annoncer(t('Pièce {0}, {1}', nommerPiece(piece), colonnes));
    else annoncer(t('Nouvelle pièce {0}', nommerPiece(piece)));
}

export function annoncerPieceCourante() {
    annoncerPieceActive(etat.pieceActuelle);
}

/** Après un déplacement ou une rotation, seule la dernière position compte. */
export function annoncerPosition() {
    const colonnes = colonnesOccupees(etat.pieceActuelle);
    if (!colonnes) return;
    _deplacement = true;
    _dernierMs = performance.now();
    _ecrire(colonnes);
}

/** Décrit le plateau à la demande, même en pause. */
export function annoncerPlateau() {
    _deplacement = true;
    _dernierMs = performance.now();
    _ecrire(decrirePlateau(etat));
}
