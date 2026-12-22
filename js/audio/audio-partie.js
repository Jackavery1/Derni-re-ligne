/** Initialisation audio et thème visuel au démarrage d'une partie (solo ou coop). */
import { store } from '../etat/store-jeu.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { AudioMoteur } from './audio.js';
import { appliquerThemeBiome, appliquerTextesBiome } from '../rendu/themes-biome.js';
import { arreterAnimationMenu } from '../rendu/menu-fond.js';

/**
 * @param {string} biomeId
 * @param {{ delaiMusique?: number, biomePrecedent?: string | null }} [opts]
 */
export function initialiserAudioBiome(biomeId, opts = {}) {
    appliquerThemeBiome(biomeId);
    appliquerTextesBiome(biomeId);
    AudioMoteur.init();
    if (AudioMoteur.ctx && AudioMoteur.actif) {
        const biomePrecedent = opts.biomePrecedent ?? AudioMoteur.biomeMusique;
        AudioMoteur.arreterMusique(0);
        const delai =
            opts.delaiMusique ?? (biomePrecedent && biomePrecedent !== biomeId ? 350 : 50);
        AudioMoteur.mondeMusique = modeHistoireEnCours()
            ? (store.histoire?.mondeActuel ?? null)
            : null;
        setTimeout(() => AudioMoteur.demarrerMusique(biomeId), delai);
    }
    arreterAnimationMenu();
}
