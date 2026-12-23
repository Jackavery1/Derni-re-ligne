import { lireStockage } from '../io/progression.js';
import { haptiqueActif } from '../audio/haptique.js';
import { enchainementCampagneActif } from '../histoire/preferences-campagne.js';
import { controlesTactilesActifs } from '../logique/controles-tactiles.js';
import {
    obtenirDaltonien,
    obtenirReduireEffetsAccessibilite,
    obtenirConstellationClicSeul,
} from './accessibilite.js';

export function appliquerContrasteDepuisStockage() {
    const contraste = lireStockage('derniereLigne_contraste', 'false') === 'true';
    document.body?.classList.toggle('contraste-eleve', contraste);
}

function afficherBascule(btn, libelle, actif) {
    // Espaces insécables : la réponse ne part pas seule à la ligne.
    btn.textContent = `${libelle}\u00a0:\u00a0${actif ? 'OUI' : 'NON'}`;
    btn.setAttribute('aria-pressed', actif ? 'true' : 'false');
    btn.classList.toggle('opt-toggle--on', actif);
}

export function mettreAJourBoutonContraste(btn) {
    const actif = document.body.classList.contains('contraste-eleve');
    afficherBascule(btn, '◐ CONTRASTE FORT', actif);
}

export function mettreAJourBoutonDaltonien(btn) {
    const actif = obtenirDaltonien();
    afficherBascule(btn, '◎ DALTONIEN', actif);
}

export function mettreAJourBoutonReduireEffets(btn) {
    const actif = obtenirReduireEffetsAccessibilite();
    afficherBascule(btn, '◇ EFFETS RÉDUITS', actif);
}

export function mettreAJourBoutonConstellationClic(btn) {
    const actif = obtenirConstellationClicSeul();
    afficherBascule(btn, '◎ CONSTELLATION AU CLIC', actif);
}

export function mettreAJourBoutonHaptique(btn) {
    const actif = haptiqueActif();
    afficherBascule(btn, '📳 VIBRATIONS', actif);
}

export function mettreAJourBoutonControlesTactiles(btn) {
    const actif = controlesTactilesActifs();
    afficherBascule(btn, '👆 TOUCHES TACTILES', actif);
}

export function mettreAJourBoutonEnchainementCampagne(btn) {
    const actif = enchainementCampagneActif();
    afficherBascule(btn, '▶ ENCHAÎNER LES CHAPITRES', actif);
}
