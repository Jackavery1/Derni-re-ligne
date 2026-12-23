import { DEUX_POINTS, t } from '../i18n/langue.js';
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
    btn.textContent = `${libelle}${DEUX_POINTS}${actif ? t('OUI') : t('NON')}`;
    btn.setAttribute('aria-pressed', actif ? 'true' : 'false');
    btn.classList.toggle('opt-toggle--on', actif);
}

export function mettreAJourBoutonContraste(btn) {
    const actif = document.body.classList.contains('contraste-eleve');
    afficherBascule(btn, t('◐ CONTRASTE FORT'), actif);
}

export function mettreAJourBoutonDaltonien(btn) {
    const actif = obtenirDaltonien();
    afficherBascule(btn, t('◎ DALTONIEN'), actif);
}

export function mettreAJourBoutonReduireEffets(btn) {
    const actif = obtenirReduireEffetsAccessibilite();
    afficherBascule(btn, t('◇ EFFETS RÉDUITS'), actif);
}

export function mettreAJourBoutonConstellationClic(btn) {
    const actif = obtenirConstellationClicSeul();
    afficherBascule(btn, t('◎ CONSTELLATION AU CLIC'), actif);
}

export function mettreAJourBoutonHaptique(btn) {
    const actif = haptiqueActif();
    afficherBascule(btn, t('📳 VIBRATIONS'), actif);
}

export function mettreAJourBoutonControlesTactiles(btn) {
    const actif = controlesTactilesActifs();
    afficherBascule(btn, t('👆 TOUCHES TACTILES'), actif);
}

export function mettreAJourBoutonEnchainementCampagne(btn) {
    const actif = enchainementCampagneActif();
    afficherBascule(btn, t('▶ ENCHAÎNER LES CHAPITRES'), actif);
}
