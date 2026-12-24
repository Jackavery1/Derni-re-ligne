import { t } from '../i18n/langue.js';
import { chargerEtatHistoire } from '../io/progression-histoire.js';
import { lireStockage } from '../io/progression-stockage.js';
import { SEQUENCE_HISTOIRE } from '../histoire/histoire-donnees-exports.js';
import { demanderConfirmationDialog } from '../ui/dialog-confirmation.js';

function introHistoireDejaVue() {
    return lireStockage('derniereLigne_introHistoireVue', '0') === '1';
}

/**
 * @param {import('../histoire/histoire-donnees-exports.js').EtatHistoire} etat
 * @returns {boolean}
 */
export function aProgressionCampagne(etat) {
    return (
        (etat.mondesCompletes?.length ?? 0) > 0 ||
        (etat.bossVaincus?.length ?? 0) > 0 ||
        (etat.journauxTrouves?.length ?? 0) > 0 ||
        etat.finObtenue != null ||
        (etat.fragmentsVusIds?.length ?? 0) > 0 ||
        (etat.interludesVusIds?.length ?? 0) > 0 ||
        etat.outroVue === true ||
        (etat.toutesFinObtenues?.length ?? 0) > 0
    );
}

/** @returns {boolean} */
export function campagnePeutEtreContinuee() {
    if (introHistoireDejaVue()) return true;
    return aProgressionCampagne(chargerEtatHistoire());
}

/** @returns {boolean} */
export function nouvellePartieNecessiteConfirmation() {
    if (introHistoireDejaVue()) return true;
    return aProgressionCampagne(chargerEtatHistoire());
}

/** @returns {string} */
export function obtenirResumeCampagne() {
    const etat = chargerEtatHistoire();
    const nbMondes = etat.mondesCompletes?.length ?? 0;

    if (etat.finObtenue) {
        return t('Campagne terminée, tous les mondes sont ouverts');
    }

    const mondeCourant = SEQUENCE_HISTOIRE.find(
        (m) => !etat.mondesCompletes.includes(m.id) && !m.estCache
    );
    if (mondeCourant && (nbMondes > 0 || introHistoireDejaVue())) {
        const total = SEQUENCE_HISTOIRE.filter((m) => !m.estCache).length;
        return t(
            'Monde {0} sur {1} : {2}',
            mondeCourant.ordreGlobal,
            total,
            mondeCourant.nomAffiche
        );
    }

    return t('La Fragmentation');
}

export function mettreAJourMenuCampagneTitre() {
    const btnContinuer = document.getElementById('btn-continuer');
    const btnNouvelle = document.getElementById('btn-nouvelle-partie');
    const sousContinuer = document.getElementById('btn-continuer-sous-titre');
    const peutContinuer = campagnePeutEtreContinuee();

    if (btnContinuer) {
        btnContinuer.classList.toggle('element-masque', !peutContinuer);
        btnContinuer.hidden = !peutContinuer;
        btnContinuer.setAttribute('aria-hidden', peutContinuer ? 'false' : 'true');
        // Entrée doit reprendre la partie, pas en recommencer une.
        if (peutContinuer && btnNouvelle && document.activeElement === btnNouvelle) {
            btnContinuer.focus({ preventScroll: true });
        }
    }

    if (sousContinuer && peutContinuer) {
        sousContinuer.textContent = obtenirResumeCampagne();
    }

    if (btnNouvelle) {
        btnNouvelle.classList.toggle('btn-nouvelle-partie--seul', !peutContinuer);
    }
}

/**
 * @returns {Promise<boolean>}
 */
export function demanderConfirmationNouvellePartie() {
    return demanderConfirmationDialog({
        dialogId: 'dialog-nouvelle-partie',
        btnOuiId: 'btn-confirm-nouvelle-partie',
        btnNonId: 'btn-annuler-nouvelle-partie',
        fallbackMessage: t('Recommencer toute la campagne ? La progression actuelle sera effacée.'),
    });
}
