import { LAYOUT } from '../config/config-jeu.js';
import { calculerEchelleInterface } from './layout-calcul.js';
import {
    appliquerControlesTactilesDepuisStockage,
    dispositionControles,
    encombrementControles,
} from '../logique/controles-tactiles.js';
import { lireInsetsSafeArea } from '../logique/safe-area.js';
import { obtenirDimensionsViewport } from '../logique/viewport-dimensions.js';

export { obtenirDimensionsViewport, estViewportPortrait } from '../logique/viewport-dimensions.js';

export { calculerEchelleInterface } from './layout-calcul.js';
import { obtenirCanvasMenuFond, menuAnimActif } from './menu-fond.js';
import { modeArchiEnCours, modeCoopEnCours } from '../etat/registre-modes.js';
import { obtenirIdBiomeFond } from '../etat/biome-fond.js';
import { demarrerFondBiome, invaliderCacheFond } from './rendu-fond-biome.js';
import { etat } from '../etat/store-jeu.js';

const SEUIL_PAYSAGE_COMPACT = 768;

function ecouterViewport(callback) {
    window.addEventListener('resize', callback);
    window.visualViewport?.addEventListener('resize', callback);
    window.visualViewport?.addEventListener('scroll', callback);
}

const LAYOUT_ARCHI = {
    panneauLargeur: 120,
    gap: 10,
    plateauLargeur: LAYOUT.plateauLargeur,
    plateauHauteur: LAYOUT.plateauHauteur,
    paddingVertical: 16,
    margeScale: 20,
    hauteurControles: LAYOUT.hauteurControles,
};

/** Téléphone debout : panneaux étroits et marges réduites, pour donner la largeur au plateau. */
const LAYOUT_TELEPHONE_DEBOUT = {
    largeurMax: 600,
    panneauLargeur: 90,
    gap: 5,
    margeScale: 8,
    /** Au-dessus du plateau les annonces, en dessous les répliques des gardiens. */
    reserveVerticale: 100,
};

/** Bande gardée libre en haut de l'écran pour les annonces, au-dessus du plateau. */
const BANDE_ANNONCES = 58;
/** Téléphone couché : la hauteur manque, les annonces vont en haut, à côté du plateau. */
const HAUTEUR_TELEPHONE_COUCHE = 480;

/** @param {number} largeur @param {number} hauteur */
export function hauteurBandeAnnonces(largeur, hauteur) {
    return largeur > hauteur && hauteur <= HAUTEUR_TELEPHONE_COUCHE ? 0 : BANDE_ANNONCES;
}

/** @param {number} largeur @param {number} hauteur */
export function mesuresInterface(largeur, hauteur) {
    const T = LAYOUT_TELEPHONE_DEBOUT;
    if (hauteur > largeur && largeur <= T.largeurMax) return T;
    return { ...LAYOUT, reserveVerticale: hauteurBandeAnnonces(largeur, hauteur) };
}

/**
 * Téléphone court : la hauteur limite l'échelle et il reste de la place sur les côtés.
 * Les panneaux la prennent, sinon « PROCHAINE » ou « PERPÉTUEL » sont coupés.
 * @param {{ panneauLargeur: number, gap: number, margeScale: number }} mesures
 * @param {number} largeur
 * @param {number} scale
 */
export function elargirPanneau(mesures, largeur, scale) {
    if (mesures.panneauLargeur !== LAYOUT_TELEPHONE_DEBOUT.panneauLargeur)
        return mesures.panneauLargeur;
    const libre = (largeur - mesures.margeScale) / scale - LAYOUT.plateauLargeur - mesures.gap * 2;
    return Math.max(mesures.panneauLargeur, Math.min(LAYOUT.panneauLargeur, Math.floor(libre / 2)));
}

function estPaysageCompact() {
    const { largeur, hauteur } = obtenirDimensionsViewport();
    return hauteur <= SEUIL_PAYSAGE_COMPACT && largeur > hauteur && largeur <= 900;
}

/**
 * @param {HTMLElement} echelle
 * @param {HTMLElement} iface
 * @param {number} largeurTotale
 * @param {number} hauteurTotale
 * @param {number} scale
 */
function appliquerEchelleInterface(echelle, iface, largeurTotale, hauteurTotale, scale) {
    echelle.style.setProperty('--iface-echelle-w', `${largeurTotale * scale}px`);
    echelle.style.setProperty('--iface-echelle-h', `${hauteurTotale * scale}px`);
    iface.style.setProperty('--iface-w', `${largeurTotale}px`);
    iface.style.setProperty('--iface-scale', String(scale));
    const touchMinPx = `${Math.ceil(48 / scale + 1e-9)}px`;
    iface.style.setProperty('--hud-touch-min', touchMinPx);
    for (const id of ['btn-pause', 'btn-mute']) {
        const btn = document.getElementById(id);
        if (!btn) continue;
        btn.style.setProperty('min-height', touchMinPx, 'important');
        btn.style.setProperty('min-width', touchMinPx, 'important');
        btn.style.setProperty('height', touchMinPx, 'important');
    }
}

function bonusHauteurTimerMarathon() {
    if (typeof document === 'undefined') return 0;
    const section = document.getElementById('section-timer-niveau');
    if (!section || section.classList.contains('element-masque')) return 0;
    return 36;
}

export function obtenirHauteurInterface() {
    const estPaysageMobile = estPaysageCompact();
    const timerBonus = bonusHauteurTimerMarathon();
    const statsH = estPaysageMobile ? 200 : LAYOUT.statsHauteur;
    const hGauche = LAYOUT.holdHauteur + 20 + statsH + 30 + timerBonus;
    const hMascotte = estPaysageMobile ? 72 : LAYOUT.mascotteHauteur;
    const hDroite = 210 + 20 + hMascotte + 20 + LAYOUT.pauseHauteur + 20;
    return Math.max(hGauche, hDroite, LAYOUT.plateauHauteur) + LAYOUT.paddingVertical;
}

const LARGEUR_MAX_ANNONCES = 620;

const VARS_NOTIF = [
    '--notif-rail-left',
    '--notif-rail-top',
    '--notif-rail-width',
    '--notif-rail-height',
];

/** Place la zone des annonces : en haut et au centre, jamais sur le plateau. */
export function adapterNotifsJeu() {
    const zone = document.getElementById('zone-notifs-jeu');
    const root = document.documentElement;
    if (!zone) return;
    const { largeur, hauteur } = obtenirDimensionsViewport();
    const bande = hauteurBandeAnnonces(largeur, hauteur);
    root.style.setProperty('--bande-annonces', `${bande}px`);
    if (!document.body?.classList.contains('partie-active')) {
        VARS_NOTIF.forEach((p) => root.style.removeProperty(p));
        return;
    }
    const coop = document.body.classList.contains('coop-active');
    const archi = document.body.classList.contains('archi-active');
    const suffixe = coop ? '-coop' : archi ? '-archi' : '';
    const canvas = document.getElementById(`zone-jeu${suffixe}`);
    const bloc = document.getElementById(`interface-echelle${suffixe}`);
    if (!canvas || !bloc) return;
    const ins = lireInsetsSafeArea();
    let left = 8;
    let top = ins.top + 4;
    let width = largeur - 16;
    let height;
    if (bande) {
        width = Math.min(width, LARGEUR_MAX_ANNONCES);
        left = (largeur - width) / 2;
        // En coop au doigt, le bandeau des scores occupe le bord de l'écran.
        if (coop && dispositionControles() !== 'aucun') top += HAUTEUR_BANDEAU_COOP;
        height = Math.max(bande - 8, canvas.getBoundingClientRect().top - top - 6);
    } else {
        // Les boutons tactiles occupent les deux bords : le rail les évite.
        const br = bloc.getBoundingClientRect();
        const bord = encombrementControles().largeurCote;
        const aGauche = br.left - ins.left - bord;
        const aDroite = largeur - br.right - ins.right - bord;
        width = Math.max(aGauche, aDroite) - 10;
        left = aGauche >= aDroite ? ins.left + bord + 4 : br.right + 6;
        top = Math.max(br.top, ins.top + 8);
        height = br.bottom - top;
    }
    root.style.setProperty('--notif-rail-left', `${left}px`);
    root.style.setProperty('--notif-rail-top', `${top}px`);
    root.style.setProperty('--notif-rail-width', `${width}px`);
    root.style.setProperty('--notif-rail-height', `${height}px`);
}

export function adapterInterface() {
    const echelle = document.getElementById('interface-echelle');
    const iface = document.getElementById('interface-jeu');
    if (!echelle || !iface) return;

    const { largeur, hauteur } = obtenirDimensionsViewport();
    const { hauteurBas, largeurCote } = encombrementControles();

    iface.style.flexDirection = 'row';
    iface.style.alignItems = 'flex-start';
    iface.style.justifyContent = 'center';
    const mesures = mesuresInterface(largeur, hauteur);
    const largeurMin = mesures.panneauLargeur * 2 + mesures.gap * 2 + LAYOUT.plateauLargeur;
    iface.style.setProperty('--panneau-ecart', `${mesures.gap}px`);
    const hauteurTotale = obtenirHauteurInterface();

    const scale = calculerEchelleInterface(
        largeur - largeurCote * 2,
        hauteur,
        largeurMin,
        hauteurTotale,
        {
            margeScale: mesures.margeScale,
            hauteurControles: hauteurBas + mesures.reserveVerticale,
            scaleMax: 2.2,
        }
    );
    const panneauLargeur = elargirPanneau(mesures, largeur, scale);
    const largeurTotale = largeurMin + (panneauLargeur - mesures.panneauLargeur) * 2;
    iface.style.setProperty('--panneau-largeur', `${panneauLargeur}px`);

    appliquerEchelleInterface(echelle, iface, largeurTotale, hauteurTotale, scale);
    adapterNotifsJeu();

    const canvasMenuFond = obtenirCanvasMenuFond();
    if (canvasMenuFond && menuAnimActif) {
        canvasMenuFond.width = largeur;
        canvasMenuFond.height = hauteur;
    }
}

export function adapterInterfaceArchi() {
    const echelle = document.getElementById('interface-echelle-archi');
    const iface = document.getElementById('interface-jeu-archi');
    if (!echelle || !iface) return;

    const estPaysageMobile = estPaysageCompact();
    const { hauteurBas, largeurCote } = encombrementControles();
    const { largeur, hauteur } = obtenirDimensionsViewport();

    iface.style.flexDirection = 'row';
    iface.style.alignItems = 'flex-start';
    iface.style.justifyContent = 'center';
    const largeurTotale =
        LAYOUT_ARCHI.panneauLargeur * 2 + LAYOUT_ARCHI.gap * 2 + LAYOUT_ARCHI.plateauLargeur;
    const hauteurTotale = estPaysageMobile
        ? Math.max(LAYOUT_ARCHI.plateauHauteur, 280) + LAYOUT_ARCHI.paddingVertical
        : LAYOUT_ARCHI.plateauHauteur + LAYOUT_ARCHI.paddingVertical;

    const scale = calculerEchelleInterface(
        largeur - largeurCote * 2,
        hauteur,
        largeurTotale,
        hauteurTotale,
        {
            margeScale: LAYOUT_ARCHI.margeScale,
            hauteurControles: hauteurBas + hauteurBandeAnnonces(largeur, hauteur),
            scaleMax: 2.2,
        }
    );

    appliquerEchelleInterface(echelle, iface, largeurTotale, hauteurTotale, scale);
    adapterNotifsJeu();
}

/** Bandeau posé au-dessus du plateau partagé : pièces, score et PAUSE. */
const HAUTEUR_BANDEAU_COOP = 60;

/** Deux colonnes de boutons (mêmes seuils que `interface-coop.css`). */
function largeurCotesCoop(largeur, hauteur) {
    if (hauteur <= 420) return 236;
    return largeur > 768 && hauteur > 600 ? 200 : 120;
}

export function adapterInterfaceCoop() {
    const echelle = document.getElementById('interface-echelle-coop');
    const iface = document.getElementById('interface-jeu-coop');
    if (!echelle || !iface) return;

    const { largeur, hauteur } = obtenirDimensionsViewport();
    // Au doigt, les panneaux laissent la place aux boutons de chaque joueur, à gauche et à droite.
    const auDoigt = dispositionControles() !== 'aucun';

    iface.style.flexDirection = 'row';
    iface.style.alignItems = auDoigt ? 'center' : 'flex-start';
    iface.style.justifyContent = 'center';
    const largeurTotale = auDoigt
        ? LAYOUT.plateauLargeur
        : LAYOUT.panneauLargeur * 2 + LAYOUT.gap * 2 + LAYOUT.plateauLargeur;
    const hauteurTotale = LAYOUT.plateauHauteur + LAYOUT.paddingVertical;
    const cotes = auDoigt ? largeurCotesCoop(largeur, hauteur) : 0;

    const scale = calculerEchelleInterface(largeur - cotes, hauteur, largeurTotale, hauteurTotale, {
        margeScale: LAYOUT.margeScale,
        hauteurControles:
            (auDoigt ? HAUTEUR_BANDEAU_COOP : 0) + hauteurBandeAnnonces(largeur, hauteur),
        scaleMin: auDoigt ? 0.3 : undefined,
        scaleMax: 2.2,
    });

    appliquerEchelleInterface(echelle, iface, largeurTotale, hauteurTotale, scale);
    adapterNotifsJeu();
}

export function initialiserLayout() {
    ecouterViewport(() => {
        appliquerControlesTactilesDepuisStockage();
        adapterInterface();
        if (modeArchiEnCours()) adapterInterfaceArchi();
        if (modeCoopEnCours()) adapterInterfaceCoop();
        void import('../logique/constellation.js').then(({ redimensionnerConstellation }) =>
            redimensionnerConstellation()
        );
        void import('../histoire/histoire-map.js').then((m) => m.redimensionnerCarteHistoire());
        invaliderCacheFond();
        if (etat.estEnCours) {
            demarrerFondBiome(obtenirIdBiomeFond());
        }
    });
}
