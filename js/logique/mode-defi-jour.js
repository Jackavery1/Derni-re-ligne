import { LOCALE, t } from '../i18n/langue.js';
import { etat } from '../etat/store-jeu.js';
import { emettre } from '../etat/bus-jeu.js';
import { obtenirDefiDuJour, lireScoreDefiJour } from './defi-jour.js';
import { BIOMES } from '../config/biomes.js';
import { obtenirEtatDeblocage } from '../io/progression.js';
import { desactiverPreferenceCoop } from './coop-preference.js';

export let defiJourActif = false;

export function basculerDefiJour() {
    if (!obtenirEtatDeblocage().mondeLibre) return;
    defiJourActif = !defiJourActif;
    if (defiJourActif) {
        etat.modeJeu = 'marathon';
        const { biomeId } = obtenirDefiDuJour();
        desactiverPreferenceCoop();
        import('./mode-sprint.js').then(({ desactiverModeSprint, mettreAJourToggleSprint }) => {
            desactiverModeSprint();
            mettreAJourToggleSprint();
        });
        emettre('defi:choisi', { biomeId });
        import('../ui/infobulles-contexte.js').then(({ proposerInfobulleModeJeu }) =>
            proposerInfobulleModeJeu('defiJour')
        );
    }
    mettreAJourToggleDefiJour();
}

/** Coop, Sprint ou un autre monde choisi : le défi ne tient plus. */
export function desactiverDefiJour() {
    if (!defiJourActif) return;
    defiJourActif = false;
    mettreAJourToggleDefiJour();
}

/** Défi à jouer si le monde lancé est bien celui du jour. @param {string} idBiome */
export function defiPourMonde(idBiome) {
    if (!defiJourActif) return null;
    const defi = obtenirDefiDuJour();
    return defi.biomeId === idBiome ? defi : null;
}

export function mettreAJourToggleDefiJour() {
    const wrap = document.getElementById('toggle-defi-jour-wrap');
    const btn = document.getElementById('toggle-defi-jour');
    const label = document.getElementById('defi-jour-label');
    const desc = document.getElementById('defi-jour-desc');
    const debloque = obtenirEtatDeblocage().mondeLibre;

    if (wrap) wrap.classList.toggle('element-masque', !debloque);
    if (!debloque) return;

    const defi = obtenirDefiDuJour();
    const biome = BIOMES[defi.biomeId];
    const record = lireScoreDefiJour(defi.date);

    if (btn) btn.classList.toggle('actif', defiJourActif);
    if (label) {
        label.textContent = defiJourActif ? t('DÉFI DU JOUR : OUI') : t('DÉFI DU JOUR : NON');
    }
    if (desc) {
        desc.textContent = t(
            '{0} {1} : effacez {2} lignes pour gagner. {3}',
            biome?.icone ?? '',
            biome?.nom ?? defi.biomeId,
            defi.objectifLignes,
            record
                ? t('Votre record du jour : {0}', record.toLocaleString(LOCALE))
                : t('Pas encore réussi aujourd’hui')
        );
    }
}
