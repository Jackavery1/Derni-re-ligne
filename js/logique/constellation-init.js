import { t } from '../i18n/langue.js';
import { dimensionnerCanvasNet, hauteurCss, largeurCss } from './canvas-net.js';
import { BIOMES, ORDRE_BIOMES_LIBRE } from '../config/biomes.js';
import { obtenirDimensionsViewport } from './viewport-dimensions.js';
import { obtenirCanvas } from './dom-utils.js';
import { biomeEstDebloqueParHistoire } from '../io/progression.js';
import { panneauBiomeConstellationOuvert } from './constellation-panneau.js';
import {
    attacherEvenementEscapeSelection,
    attacherEvenementsConstellation,
} from './constellation-evenements.js';
import {
    constellationEtoiles,
    constellationNoeuds,
    definirBiomeChoisi,
    definirBiomeHover,
    definirCanvasConstellation,
    marquerSelectBiomesClavierOk,
    obtenirBiomeChoisi,
    selectBiomesClavierEstOk,
} from './constellation-etat.js';
import {
    calculerZoneConstellation,
    disposerConstellation,
    ficheEnBas,
    ficheOuverteDEmblee,
} from './constellation-zone.js';

let deps = {};
/** Fiche affichée : elle peut être celle d'un monde verrouillé, donc différente du biome choisi. */
let biomeAffiche = null;

function panneauBiomeEstOuvert() {
    return panneauBiomeConstellationOuvert();
}

/** @param {object} configuration */
export function configurerConstellationInit(configuration) {
    deps = configuration;
}

function depsPanneauBiome(lancerBiome) {
    return {
        obtenirRecordBiome: deps.obtenirRecordBiome,
        obtenirRecordNiveauBiome: deps.obtenirRecordNiveauBiome,
        calculerEtoiles: deps.calculerEtoiles,
        formaterEtoiles: deps.formaterEtoiles,
        appliquerThemeBiome: deps.appliquerThemeBiome,
        lancerBiome,
        ouvrirHistoireVersMonde: deps.ouvrirHistoireVersMonde,
    };
}

export function masquerInfoBiome() {
    deps.fermerPanneauBiome?.();
    deps.masquerBarreModesBiome?.();
    const canvas = obtenirCanvas('canvas-constellation');
    if (canvas) placerMondes(canvas);
}

/** @param {HTMLCanvasElement} canvas */
function placerMondes(canvas) {
    // Avant la mesure : l'en-tête se recentre à côté de la fiche.
    const ficheACote =
        panneauBiomeEstOuvert() && !ficheEnBas(largeurCss(canvas), hauteurCss(canvas));
    document.getElementById('selection-overlay')?.classList.toggle('a-cote-fiche', ficheACote);
    const entete = document.getElementById('selection-header')?.getBoundingClientRect();
    const retour = document.getElementById('btn-selection-retour')?.getBoundingClientRect();
    const zone = calculerZoneConstellation({
        largeur: largeurCss(canvas),
        hauteur: hauteurCss(canvas),
        haut: entete?.bottom ?? 0,
        bas: retour?.height ? hauteurCss(canvas) - retour.top : 0,
        panneauOuvert: panneauBiomeEstOuvert(),
    });
    const { rayon, nomsVisibles, largeurNom, positions } = disposerConstellation(
        constellationNoeuds.length,
        zone
    );
    constellationNoeuds.forEach((noeud, i) =>
        Object.assign(noeud, positions[i], { rayon, nomVisible: nomsVisibles, largeurNom })
    );
}

/** @param {string} idBiome */
export function mettreAJourInfoBiome(idBiome) {
    biomeAffiche = idBiome;
    deps.ouvrirPanneauBiome?.(idBiome, depsPanneauBiome(deps.lancerBiome));
    const canvas = obtenirCanvas('canvas-constellation');
    if (canvas) placerMondes(canvas);
}

function compterBiomesDebloques() {
    let n = 0;
    for (const id of ORDRE_BIOMES_LIBRE) {
        if (biomeEstDebloqueParHistoire(id)) n++;
    }
    return n;
}

function mettreAJourEnteteSelection() {
    const titre = document.getElementById('sel-titre-jeu');
    const sousTitre = document.getElementById('sel-sous-titre');
    if (titre) titre.textContent = t('CHOISIR UN MONDE');
    if (sousTitre) {
        const nb = compterBiomesDebloques();
        sousTitre.textContent = t(
            'NIVEAU GLOBAL : {0} — {1}/{2} MONDES',
            deps.obtenirNiveauGlobal(),
            nb,
            ORDRE_BIOMES_LIBRE.length
        );
    }
}

/** @param {(noeud: object, doubleTap?: boolean) => void} traiterSelectionNoeud */
function mettreAJourSelectBiomesClavier(traiterSelectionNoeud) {
    const select = /** @type {HTMLSelectElement | null} */ (
        document.getElementById('sel-biome-clavier')
    );
    if (!select) return;

    select.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = t('Choisir un monde');
    select.appendChild(placeholder);

    for (const noeud of constellationNoeuds) {
        const opt = document.createElement('option');
        opt.value = noeud.id;
        opt.textContent = noeud.verrouille
            ? t('{0} (verrouillé)', noeud.biome.nom)
            : noeud.biome.nom;
        opt.disabled = noeud.verrouille;
        if (noeud.id === obtenirBiomeChoisi()) opt.selected = true;
        select.appendChild(opt);
    }

    if (!selectBiomesClavierEstOk()) {
        marquerSelectBiomesClavierOk();
        select.addEventListener('change', () => {
            const noeud = constellationNoeuds.find((n) => n.id === select.value);
            if (noeud) traiterSelectionNoeud(noeud, false);
        });
    }
}

/** @param {(noeud: object, doubleTap?: boolean) => void} traiterSelectionNoeud */
export function initConstellation(traiterSelectionNoeud) {
    const canvasConst = obtenirCanvas('canvas-constellation');
    if (!canvasConst) return;
    const ctxConst = canvasConst.getContext('2d');
    definirCanvasConstellation(canvasConst, ctxConst);

    const { largeur: w, hauteur: h } = obtenirDimensionsViewport();
    dimensionnerCanvasNet(canvasConst, w, h);

    constellationEtoiles.length = 0;
    constellationNoeuds.length = 0;
    definirBiomeHover(null);
    definirBiomeChoisi(deps.obtenirBiomeActif());

    for (let i = 0; i < 200; i++) {
        constellationEtoiles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            rayon: 0.5 + Math.random() * 1.5,
            opaciteBase: 0.1 + Math.random() * 0.6,
            phase: Math.random() * Math.PI * 2,
            vitesseTwinkle: 0.002 + Math.random() * 0.006,
        });
    }

    for (const id of ORDRE_BIOMES_LIBRE) {
        constellationNoeuds.push({
            id,
            biome: BIOMES[id],
            x: 0,
            y: 0,
            rayon: 0,
            pulsation: Math.random() * Math.PI * 2,
            vitessePuls: 0.02 + Math.random() * 0.01,
            verrouille: !biomeEstDebloqueParHistoire(id),
            flashRejet: 0,
        });
    }

    mettreAJourEnteteSelection();
    const biomeChoisi = obtenirBiomeChoisi();
    if (biomeChoisi && BIOMES[biomeChoisi] && ficheOuverteDEmblee(w, h)) {
        mettreAJourInfoBiome(biomeChoisi);
    } else {
        masquerInfoBiome();
    }

    attacherEvenementsConstellation();
    attacherEvenementEscapeSelection();
    mettreAJourSelectBiomesClavier(traiterSelectionNoeud);
}

/** @param {(noeud: object, doubleTap?: boolean) => void} traiterSelectionNoeud */
export function redimensionnerConstellationInit(traiterSelectionNoeud) {
    if (!document.getElementById('ecran-selection')?.classList.contains('actif')) return;
    const choix = obtenirBiomeChoisi();
    const affiche = panneauBiomeEstOuvert() ? (biomeAffiche ?? choix) : null;
    initConstellation(traiterSelectionNoeud);
    if (choix && BIOMES[choix]) definirBiomeChoisi(choix);
    if (affiche && BIOMES[affiche]) mettreAJourInfoBiome(affiche);
}
