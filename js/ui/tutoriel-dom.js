import { t } from '../i18n/langue.js';
import { lireStockage, ecrireStockage } from '../io/progression.js';
import { activerFocusTrap } from './focus-trap.js';
import {
    CLES,
    SLIDES_PROLOGUE,
    SLIDES_LIBRE,
    CONTROLES_CLAVIER,
    CONTROLES_TACTILES,
    CONTENUS,
} from './tutoriel-contenus.js';

function tutorielDejaVu(cle) {
    return lireStockage(cle, '0') === '1';
}

function marquerTutorielVu(cle) {
    ecrireStockage(cle, '1');
}

export function reinitialiserTutoriels() {
    for (const cle of Object.values(CLES)) {
        try {
            localStorage.removeItem(cle);
        } catch {
            /* ignore */
        }
    }
    try {
        localStorage.removeItem('derniereLigne_tutorielVu');
    } catch {
        /* ignore */
    }
}

/** @param {{ touche: string, action: string }[]} controles @param {string} classe */
function creerGuide(controles, classe) {
    const dl = document.createElement('dl');
    dl.className = `guide guide-options tutoriel-guide ${classe}`;
    for (const { touche, action } of controles) {
        const dt = document.createElement('dt');
        dt.textContent = touche;
        const dd = document.createElement('dd');
        dd.textContent = action;
        dl.appendChild(dt);
        dl.appendChild(dd);
    }
    return dl;
}

/** @param {{ titre: string, lignes: string[] }} contenu @param {boolean} [avecControles] */
function remplirContenu(contenu, avecControles = false) {
    const titre = document.getElementById('tutoriel-titre');
    const corps = document.getElementById('tutoriel-corps');
    const blocControles = document.getElementById('tutoriel-controles');

    if (titre) titre.textContent = contenu.titre;
    if (corps) {
        corps.replaceChildren();
        for (const ligne of contenu.lignes) {
            const p = document.createElement('p');
            p.className = 'tutoriel-texte';
            p.textContent = ligne;
            corps.appendChild(p);
        }
    }

    if (blocControles) {
        blocControles.replaceChildren();
        if (avecControles) {
            blocControles.classList.remove('element-masque');
            const intro = document.createElement('p');
            intro.className = 'tutoriel-controles-intro';
            intro.textContent = t('CONTRÔLES');
            blocControles.appendChild(intro);

            blocControles.appendChild(creerGuide(CONTROLES_CLAVIER, 'tutoriel-guide-clavier'));
            blocControles.appendChild(creerGuide(CONTROLES_TACTILES, 'tutoriel-guide-tactile'));

            const mobile = document.createElement('p');
            mobile.className = 'tutoriel-controles-mobile';
            mobile.textContent = t('Les boutons autour du plateau font la même chose.');
            blocControles.appendChild(mobile);
        } else {
            blocControles.classList.add('element-masque');
        }
    }
}

/** @type {(() => void) | null} */
let desactiverFocusTrap = null;

/** @type {number} */
let indexSlidePrologue = 0;

/** @type {number} */
let indexSlideLibre = 0;

/** @type {(() => void) | null} */
let callbackPrologue = null;

/** @type {(() => void) | null} */
let callbackLibre = null;

/** @type {(() => void) | null} */
let desactiverEchapTutoriel = null;

/** @param {HTMLElement} overlay @param {() => void} surEchap */
function ouvrirOverlayTutoriel(overlay, surEchap) {
    desactiverFocusTrap?.();
    desactiverEchapTutoriel?.();
    overlay.classList.remove('element-masque');
    overlay.setAttribute('aria-hidden', 'false');
    desactiverFocusTrap = activerFocusTrap(overlay);
    /** @param {KeyboardEvent} e */
    const handler = (e) => {
        if (e.key === 'Escape') surEchap();
    };
    overlay.addEventListener('keydown', handler);
    desactiverEchapTutoriel = () => {
        overlay.removeEventListener('keydown', handler);
        desactiverEchapTutoriel = null;
    };
}

function fermerTutoriel(cleStockage, onFermer) {
    marquerTutorielVu(cleStockage);
    desactiverFocusTrap?.();
    desactiverEchapTutoriel?.();
    indexSlidePrologue = 0;
    indexSlideLibre = 0;
    callbackPrologue = null;
    callbackLibre = null;
    document.getElementById('overlay-tutoriel')?.classList.add('element-masque');
    document.getElementById('overlay-tutoriel')?.setAttribute('aria-hidden', 'true');
    onFermer?.();
}

function afficherSlide(slides, index) {
    const slide = slides[index];
    if (!slide) return;
    remplirContenu(slide, !!slide.avecControles);

    const indicateur = document.getElementById('tutoriel-indicateur');
    if (indicateur) {
        indicateur.textContent = slides.length > 1 ? `${index + 1} / ${slides.length}` : '';
    }

    const btnFermer = document.getElementById('btn-tutoriel-fermer');
    if (btnFermer) {
        btnFermer.textContent = index < slides.length - 1 ? t('SUIVANT') : t('COMPRIS — JOUER');
    }
}

function afficherSlidePrologue(index) {
    afficherSlide(SLIDES_PROLOGUE, index);
}

function afficherSlideLibre(index) {
    afficherSlide(SLIDES_LIBRE, index);
}

function avancerSlidePrologue() {
    if (indexSlidePrologue < SLIDES_PROLOGUE.length - 1) {
        indexSlidePrologue++;
        afficherSlidePrologue(indexSlidePrologue);
        return;
    }
    fermerTutoriel(CLES.prologue, callbackPrologue ?? undefined);
}

function avancerSlideLibre() {
    if (indexSlideLibre < SLIDES_LIBRE.length - 1) {
        indexSlideLibre++;
        afficherSlideLibre(indexSlideLibre);
        return;
    }
    fermerTutoriel(CLES.libre, callbackLibre ?? undefined);
}

/**
 * Tutoriel d’accueil mode libre : avant la première partie constellation.
 * @param {() => void} [onCompris]
 */
export function afficherTutorielLibreAvantPartie(onCompris) {
    const cle = CLES.libre;
    if (tutorielDejaVu(cle)) {
        onCompris?.();
        return;
    }

    indexSlideLibre = 0;
    callbackLibre = onCompris ?? null;

    const overlay = document.getElementById('overlay-tutoriel');
    if (!overlay) {
        onCompris?.();
        return;
    }

    afficherSlideLibre(0);
    ouvrirOverlayTutoriel(overlay, () => avancerSlideLibre());

    const btnFermer = document.getElementById('btn-tutoriel-fermer');
    if (btnFermer) {
        btnFermer.onclick = () => avancerSlideLibre();
    }
}

/**
 * Tutoriel d’accueil histoire : apres la premiere cutscene du prologue, avant la partie.
 * @param {() => void} [onCompris]
 */
export function afficherTutorielPrologueApresCutscene(onCompris) {
    const cle = CLES.prologue;
    if (tutorielDejaVu(cle)) {
        onCompris?.();
        return;
    }

    indexSlidePrologue = 0;
    callbackPrologue = onCompris ?? null;

    const overlay = document.getElementById('overlay-tutoriel');
    if (!overlay) {
        onCompris?.();
        return;
    }

    afficherSlidePrologue(0);
    ouvrirOverlayTutoriel(overlay, () => avancerSlidePrologue());

    const btnFermer = document.getElementById('btn-tutoriel-fermer');
    if (btnFermer) {
        btnFermer.onclick = () => avancerSlidePrologue();
    }
}

/**
 * @param {'coop' | 'architecte' | 'oracle' | 'distorsion'} contexte
 * @param {(() => void) | null} [onFerme]
 */
export function afficherTutorielContextuel(contexte, onFerme = null) {
    const cle = CLES[contexte];
    const contenu = CONTENUS[contexte];
    if (!cle || !contenu || tutorielDejaVu(cle)) {
        onFerme?.();
        return;
    }

    const overlay = document.getElementById('overlay-tutoriel');
    if (!overlay) return;

    remplirContenu(contenu, false);
    const fermerContextuel = () => {
        fermerTutoriel(cle);
        onFerme?.();
    };
    ouvrirOverlayTutoriel(overlay, fermerContextuel);

    const btnFermer = document.getElementById('btn-tutoriel-fermer');
    if (btnFermer) {
        btnFermer.textContent = t('COMPRIS');
        btnFermer.onclick = fermerContextuel;
    }
}
