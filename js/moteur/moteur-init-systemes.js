import { t } from '../i18n/langue.js';
import {
    brancherContextePartie,
    partageRapportPossible,
    transmettreRapportErreurs,
} from '../io/logger.js';
import { configurerMeteo } from '../logique/meteo.js';
import { configurerReliques } from '../logique/reliques.js';
import { AudioMoteur, configurerAudioMoteur } from '../audio/audio.js';
import {
    ecrireStockage,
    sauvegarderBiomeActif,
    obtenirRecordBiome,
    obtenirRecordNiveauBiome,
    calculerEtoiles,
    formaterEtoiles,
    biomeEstDebloque,
    migrerClesLocalStorage,
} from '../io/progression.js';
import { modeDifficulte } from '../logique/mode-difficulte.js';
import {
    etat,
    store,
    definirBiomeActif,
    obtenirBiomeActif,
    obtenirNiveauGlobal,
} from '../etat/store-jeu.js';
import { obtenirForme, lierCouleursTetrominos } from '../logique/piece-jeu.js';
import { creerParticulesExplosion } from '../etat/particules-spawn.js';
import { initialiserCanvas, demarrerJeu } from '../logique/partie.js';
import { initialiserEffetsPartie } from '../logique/effets-partie.js';
import { initialiserPartieFinEffets } from '../ui/partie-fin-effets.js';
import { initialiserFondBiomeBus } from '../rendu/rendu-fond-biome.js';
import { initialiserCoopPreviewBus } from '../rendu/coop-rendu.js';
import { initialiserPartieRenduBus } from '../rendu/partie-rendu-bus.js';
import { initialiserEffetsVisuelsPartie } from '../rendu/effets-visuels-partie.js';
import { initialiserConstellationBoucleBus } from '../rendu/constellation-boucle.js';
import { initialiserBoucleTickRenduBus } from '../rendu/boucle-tick-rendu-bus.js';
import { initialiserArchiRenduBus } from '../rendu/archi-rendu-bus.js';
import { initialiserCoopBoucleBus } from '../rendu/coop-boucle-raf.js';
import { mettreAJourBoutonsMute } from '../ui/options-mute-ui.js';
import { coopEstPrefere } from '../logique/coop-preference.js';
import { appliquerThemeBiome } from '../ui/ecrans-ui.js';
import { initialiserHaptique } from '../audio/haptique.js';
import { appliquerControlesTactilesDepuisStockage } from '../logique/controles-tactiles.js';
import { enregistrerPlanificateurPushCloud } from '../io/progression-stockage.js';

function initialiserSyncCloudDiffere() {
    void import('../io/progression-sync-cloud.js').then(
        ({ initialiserSyncCloud, synchroniserCloudAuDemarrage, planifierPushCloud }) => {
            enregistrerPlanificateurPushCloud(planifierPushCloud);
            initialiserSyncCloud();
            const lancerSyncCloud = () => void synchroniserCloudAuDemarrage();
            if (typeof requestIdleCallback === 'function') {
                requestIdleCallback(lancerSyncCloud, { timeout: 4000 });
            } else {
                setTimeout(lancerSyncCloud, 0);
            }
        }
    );
}

export function initialiserSystemesMoteur() {
    migrerClesLocalStorage();
    initialiserHaptique();
    initialiserFondBiomeBus();
    initialiserCoopPreviewBus();
    initialiserPartieRenduBus();
    initialiserEffetsVisuelsPartie();
    initialiserConstellationBoucleBus();
    initialiserBoucleTickRenduBus();
    initialiserArchiRenduBus();
    initialiserCoopBoucleBus();
    appliquerControlesTactilesDepuisStockage();
    initialiserSyncCloudDiffere();
    initialiserEffetsPartie();
    initialiserPartieFinEffets();
    configurerMeteo({
        obtenirEtat: () => etat,
        obtenirBiomeActif,
        creerParticulesExplosion,
    });
    configurerReliques({
        obtenirEtat: () => etat,
        obtenirBiomeActif,
        obtenirForme,
        creerParticulesExplosion,
    });

    brancherContextePartie(() => ({
        enCours: etat.estEnCours,
        monde: store.histoire.mondeActuel ?? obtenirBiomeActif(),
        etape: (store.histoire.difficulte?.etape ?? 0) + 1,
        difficulte: modeDifficulte().id,
        lignes: etat.lignes,
    }));

    document.getElementById('btn-recharger-erreur')?.addEventListener('click', () => {
        window.location.reload();
    });

    const btnRapport = document.getElementById('btn-copier-rapport-erreur');
    if (btnRapport && partageRapportPossible()) btnRapport.textContent = t('ENVOYER LE RAPPORT');
    btnRapport?.addEventListener('click', async () => {
        try {
            if ((await transmettreRapportErreurs()) !== 'copie') return;
            const libelle = btnRapport.textContent;
            btnRapport.textContent = t('COPIÉ !');
            btnRapport.toggleAttribute('disabled', true);
            setTimeout(() => {
                btnRapport.textContent = libelle;
                btnRapport.toggleAttribute('disabled', false);
            }, 2000);
        } catch {
            /* clipboard refusé ou indisponible */
        }
    });

    configurerAudioMoteur({
        obtenirBiomeActif,
        obtenirNiveau: () => etat.niveau,
        ecrireStockage,
        onMuteChange: mettreAJourBoutonsMute,
    });

    if (document.getElementById('canvas-plateau')) {
        if (!initialiserCanvas()) return false;
    }

    lierCouleursTetrominos();

    void import('../logique/constellation.js').then(({ configurerConstellation }) =>
        configurerConstellation({
            obtenirNiveauGlobal,
            obtenirBiomeActif,
            definirBiomeActif,
            sauvegarderBiomeActif,
            obtenirRecordBiome,
            obtenirRecordNiveauBiome,
            calculerEtoiles,
            formaterEtoiles,
            biomeEstDebloque,
            appliquerThemeBiome,
            demarrerJeu,
            demarrerCooperatif: () => {
                void import('../logique/coop-jeu.js').then(({ demarrerCooperatif }) =>
                    demarrerCooperatif()
                );
            },
            modeCoopEstActif: coopEstPrefere,
            sonMenu: (type) => AudioMoteur.son(type),
            ouvrirHistoireVersMonde: (mondeId) => {
                void import('../histoire/histoire-navigation.js').then(
                    ({ definirMondeCibleCarte }) => {
                        definirMondeCibleCarte(mondeId);
                        void import('../histoire/histoire-intro.js').then(
                            ({ ouvrirModeHistoireDepuisMenu }) => ouvrirModeHistoireDepuisMenu()
                        );
                    }
                );
            },
        })
    );

    return true;
}
