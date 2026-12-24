import { LOCALE, t } from '../i18n/langue.js';
import { AudioMoteur } from '../audio/audio.js';
import { ECRANS, etat, definirEcranActuel } from '../etat/store-jeu.js';
import { FRAGMENTS_REQUIS_PAR_ECRAN } from './ecrans-config.js';
import { assurerFragmentsEcran } from './charger-ecrans.js';
import { demarrerAnimationMenu, arreterAnimationMenu } from '../rendu/menu-fond.js';
import { cacherBanniereVivant } from '../logique/vivant.js';
import { mettreAJourAffichageRecord } from '../rendu/hud-jeu.js';
import { annoncer } from './annonces.js';
import { mettreAJourVisibiliteModesDebloques } from './deblocage-ui.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { modeArchiActif } from '../etat/registre-modes.js';
import { demarrerFondMeta, arreterFondMeta } from '../rendu/fond-ecrans-meta.js';
import { adapterNotifsJeu } from '../rendu/layout-jeu.js';
import { chargerIconesPixel } from '../rendu/icones-pixel.js';
import { prefetchRessourcesPartie } from '../io/prefetch-ressources-partie.js';
import { chargerAchievementsDonnees } from '../achievements/achievements-donnees-chargement.js';
import { configurerNavigationActions } from './navigation-actions.js';

const FONDS_META = {
    [ECRANS.CODEX]: { canvasId: 'fond-meta-codex', teinte: '#ff2d78' },
    [ECRANS.PROFIL]: { canvasId: 'fond-meta-profil', teinte: '#00ddc8' },
    [ECRANS.ACHIEVEMENTS]: { canvasId: 'fond-meta-memorial', teinte: '#ffbb44' },
    [ECRANS.ARCHI_SELECTION]: { canvasId: 'fond-meta-architecte', teinte: '#ffbb44' },
};

let _optionsUiInitialise = false;

export { annoncer };

async function _demarrerConstellation() {
    const { demarrerConstellation } = await import('../logique/constellation.js');
    demarrerConstellation();
}

async function _arreterConstellation() {
    const { arreterConstellation } = await import('../logique/constellation.js');
    arreterConstellation();
}

const ECRANS_AVEC_ICONES_PIXEL = new Set([
    ECRANS.SELECTION,
    ECRANS.ACHIEVEMENTS,
    ECRANS.PROFIL,
    ECRANS.CODEX,
    ECRANS.ARCHI_SELECTION,
    ECRANS.HISTOIRE_MAP,
]);

let _ongletsCodexBranches = false;

/** Branché avant le chargement du module : un appui trop rapide n'est plus perdu. */
function brancherOngletsCodex() {
    if (_ongletsCodexBranches) return;
    _ongletsCodexBranches = true;
    document.querySelectorAll('.codex-onglet').forEach((btn) => {
        if (!(btn instanceof HTMLElement)) return;
        btn.addEventListener('click', () => {
            void import('../codex.js').then((codex) =>
                codex.changerChapitreCodex(btn.dataset.chapitre, btn)
            );
        });
    });
}

async function _assurerIconesPixelSiBesoin(idEcran) {
    if (!ECRANS_AVEC_ICONES_PIXEL.has(idEcran)) return;
    await chargerIconesPixel();
}

export function mettreAJourVisibilitePartie(idEcran) {
    const ecransHorsPartie = [
        ECRANS.TITRE,
        ECRANS.SELECTION,
        ECRANS.OPTIONS,
        ECRANS.ACHIEVEMENTS,
        ECRANS.PROFIL,
        ECRANS.CODEX,
        ECRANS.ARCHI_SELECTION,
        ECRANS.ARCHI_RESULTAT,
        ECRANS.HISTOIRE_MAP,
        ECRANS.HISTOIRE_CUTSCENE,
        ECRANS.HISTOIRE_JOURNAL,
        ECRANS.HISTOIRE_FIN,
    ];
    if (ecransHorsPartie.includes(idEcran)) {
        document.body.classList.remove('partie-active');
        cacherBanniereVivant();
        adapterNotifsJeu();
    }
}

/**
 * Rend la zone de jeu (visible derriere les overlays comme la pause) inerte
 * pour que la navigation clavier ne puisse pas atteindre ses boutons.
 * @param {boolean} inerte
 */
function definirZoneJeuInerte(inerte) {
    for (const id of ['conteneur-principal', 'conteneur-principal-coop']) {
        const el = document.getElementById(id);
        if (el) el.inert = inerte;
    }
}

/** Le titre et la carte partagent la même piste ; sans fichier, le titre reste silencieux. */
function mettreAJourMusiqueEcran(idEcran) {
    if (idEcran !== ECRANS.TITRE && idEcran !== ECRANS.HISTOIRE_MAP) return;
    const jouee = AudioMoteur.demarrerMusiqueMenu();
    if (!jouee && idEcran === ECRANS.TITRE) AudioMoteur.arreterMusique(500);
}

/** @param {HTMLElement | null} ecran */
function focaliserPremierControle(ecran) {
    const cible =
        ecran?.querySelector('[data-focus-initial]:not(.element-masque)') ??
        ecran?.querySelector('button:not(.element-masque), [href], input');
    if (cible instanceof HTMLElement) cible.focus({ preventScroll: true });
}

export function afficherEcran(idEcran) {
    void _afficherEcranAvecFragments(idEcran);
}

export function afficherEcranAsync(idEcran) {
    return _afficherEcranAvecFragments(idEcran);
}

async function _afficherEcranAvecFragments(idEcran) {
    const fragments = FRAGMENTS_REQUIS_PAR_ECRAN[idEcran];
    if (fragments?.length) {
        await assurerFragmentsEcran(fragments);
        document.dispatchEvent(new CustomEvent('neo:fragments-injectes'));
    }
    definirEcranActuel(idEcran);
    document.querySelectorAll('.ecran').forEach((el) => el.classList.remove('actif'));
    const ecran = document.getElementById(idEcran);
    ecran?.classList.add('actif');
    definirZoneJeuInerte(true);
    focaliserPremierControle(ecran);

    mettreAJourVisibilitePartie(idEcran);
    mettreAJourMusiqueEcran(idEcran);

    await _assurerIconesPixelSiBesoin(idEcran);

    if (idEcran === ECRANS.TITRE) {
        mettreAJourAffichageRecord();
        demarrerAnimationMenu();
        mettreAJourVisibiliteModesDebloques();
    } else {
        arreterAnimationMenu();
    }

    if (idEcran === ECRANS.SELECTION) {
        void prefetchRessourcesPartie().catch(() => undefined);
        void _demarrerConstellation();
    } else {
        void _arreterConstellation();
    }

    if (idEcran === ECRANS.ACHIEVEMENTS) {
        await chargerAchievementsDonnees();
        const { genererGalerieAchievements } = await import('../achievements/achievements-ui.js');
        genererGalerieAchievements();
        mettreAJourVisibiliteModesDebloques();
    }

    if (idEcran === ECRANS.PROFIL) {
        import('./profil-jeu.js').then(({ chargerProfilDernier, afficherProfil }) => {
            chargerProfilDernier();
            afficherProfil();
        });
        import('./options-progression-ui.js').then(({ initialiserSauvegardeProgression }) =>
            initialiserSauvegardeProgression()
        );
        mettreAJourVisibiliteModesDebloques();
    }

    if (idEcran === ECRANS.CODEX) {
        brancherOngletsCodex();
        const codex = await import('../codex.js');
        codex.rechargerCodex();
        codex.initialiserCodexUI();
        void codex.verifierCodex().then(() => codex.genererCodexComplet());
    }

    if (idEcran === ECRANS.OPTIONS && !_optionsUiInitialise) {
        _optionsUiInitialise = true;
        const { initialiserOptions } = await import('./options-ui.js');
        initialiserOptions();
    }

    const fondMeta = FONDS_META[idEcran];
    if (fondMeta) {
        demarrerFondMeta(fondMeta.canvasId, { teinte: fondMeta.teinte });
    } else {
        arreterFondMeta();
    }

    if (idEcran === ECRANS.HISTOIRE_MAP) {
        void import('../histoire/histoire-map.js').then(({ demarrerCarteHistoire }) =>
            demarrerCarteHistoire()
        );
    } else {
        void import('../histoire/histoire-map.js').then(({ arreterCarteHistoire }) =>
            arreterCarteHistoire()
        );
    }

    if (idEcran === ECRANS.GAME_OVER || idEcran === ECRANS.GAME_OVER_COOP) {
        mettreAJourVisibiliteModesDebloques();
    }

    if (idEcran === ECRANS.PAUSE) {
        const elS = document.getElementById('pause-score');
        const elL = document.getElementById('pause-lignes');
        const elN = document.getElementById('pause-niveau');
        if (elS) elS.textContent = etat.score.toLocaleString(LOCALE);
        if (elL) elL.textContent = String(etat.lignes);
        if (elN) elN.textContent = String(etat.niveau);
        // Restaure les libelles solo (le mode Architecte les remplace par les siens).
        const labelLignes = document.querySelector('#ecran-pause [data-label="lignes"]');
        if (labelLignes) labelLignes.textContent = t('LIGNES');
        const labelNiveau = document.querySelector('#ecran-pause [data-label="niveau"]');
        if (labelNiveau) labelNiveau.textContent = t('NIVEAU');
        document
            .getElementById('btn-pause-carte')
            ?.classList.toggle('element-masque', !modeHistoireEnCours() || modeArchiActif());
    }
}

export function cacherEcrans() {
    document.querySelectorAll('.ecran').forEach((el) => el.classList.remove('actif'));
    definirZoneJeuInerte(false);
    arreterAnimationMenu();
    void _arreterConstellation();
    arreterFondMeta();
    void import('../histoire/histoire-map.js').then(({ arreterCarteHistoire }) =>
        arreterCarteHistoire()
    );
}

/** @param {() => void} [apresNavigation] */
export function retournerAuMenuTitre(apresNavigation) {
    cacherEcrans();
    afficherEcran(ECRANS.TITRE);
    apresNavigation?.();
}

configurerNavigationActions({
    cacherEcrans,
    afficherEcranAsync,
});
