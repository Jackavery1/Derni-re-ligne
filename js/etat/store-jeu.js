/**
 * Barrel public de l'état de jeu — réexporte store-core, store-etat-partie,
 * store-refs-canvas et helpers accessibilité. Point d'entrée unique pour la
 * logique solo/coop qui lit ou modifie l'état runtime.
 */
export { store } from './store-core.js';

export {
    ECRANS,
    MAX_PARTICULES,
    DUREE_TRANSITION,
    CARACTERES_HEX,
    VERTS_FORET,
    etat,
    particules,
    particulesAmbiance,
    textesFlottants,
    secousse,
    flashVerrou,
    flashLignes,
    flashTopout,
    touchesActives,
    couleurAmbRgb,
    dasEtat,
} from './store-core.js';

export {
    obtenirBiomeActif,
    obtenirNiveauGlobal,
    obtenirCompteurPieces,
    obtenirSeuilProchRelique,
    obtenirReliqueEnAttente,
    obtenirReliqueActive,
    obtenirTransitionAlpha,
    obtenirTransitionDebut,
    obtenirTouchDepart,
    obtenirLockDelayRestant,
    obtenirNbLockResets,
    obtenirPieceAuSol,
    obtenirSacPieces,
    obtenirEffetsReduits,
    obtenirFpsMoyen,
    obtenirIdFrame,
    obtenirBoucleActive,
    obtenirDernierTimestamp,
    obtenirAccumulateur,
    obtenirDerniereSecondeTemps,
    obtenirPrefererMoinsAnimations,
    definirBiomeActif,
    definirNiveauGlobal,
    ajouterNiveauGlobal,
    definirReliqueActive,
    definirReliqueEnAttente,
    definirCompteurPieces,
    incrementerCompteurPieces,
    definirSeuilProchRelique,
    definirEcranActuel,
    definirTransitionAlpha,
    definirTransitionDebut,
    demarrerTransition,
    definirCouleurAmbRgb,
    definirDerniereSecondeTemps,
    definirLockDelayRestant,
    definirNbLockResets,
    definirPieceAuSol,
    definirFpsMoyen,
    definirEffetsReduits,
    definirIdFrame,
    definirBoucleActive,
    definirDernierTimestamp,
    definirAccumulateur,
    definirTouchDepart,
} from './store-etat-partie.js';

export {
    obtenirCanvasPlateau,
    obtenirCtx,
    obtenirCanvasPreview,
    obtenirCtxPreview,
    obtenirCanvasReserve,
    obtenirCtxReserve,
    definirRefsCanvas,
} from './store-refs-canvas.js';

export {
    obtenirDaltonien,
    obtenirReduireEffetsAccessibilite,
    obtenirEffetsAccessibiliteReduits,
} from '../ui/accessibilite.js';
