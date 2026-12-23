import { BIOMES } from '../config/biomes.js';
import { mettreAJourVisibiliteModesDebloques } from '../ui/deblocage-ui.js';
import { biomeEstDebloqueParHistoire } from '../io/progression.js';
import { ecouter, emettre } from '../etat/bus-jeu.js';
import {
    ouvrirPanneauBiomeConstellation,
    fermerPanneauBiomeConstellation,
    panneauBiomeConstellationOuvert,
    masquerBarreModesBiome,
} from './constellation-panneau.js';
import {
    initialiserPanneauDetail,
    abonnerFermeturePanneauDetail,
} from '../ui/ui-panneau-detail.js';
import { afficherTutorielLibreAvantPartie } from '../ui/tutoriel.js';
import { initialiserConfigurationEvenementsConstellation } from './constellation-etat.js';
import {
    configurerConstellationInit,
    initConstellation,
    masquerInfoBiome,
    mettreAJourInfoBiome,
    redimensionnerConstellationInit,
} from './constellation-init.js';
import {
    constellationNoeuds,
    definirBiomeChoisi,
    definirBiomeHover,
    obtenirBiomeChoisi,
} from './constellation-etat.js';
import { defiPourMonde } from './mode-defi-jour.js';
import { etat } from '../etat/store-jeu.js';

let abonnementFermeturePanneauOk = false;
let deps = {};

function panneauBiomeEstOuvert() {
    return panneauBiomeConstellationOuvert();
}

initialiserConfigurationEvenementsConstellation(
    panneauBiomeEstOuvert,
    masquerInfoBiome,
    mettreAJourInfoBiome,
    traiterSelectionNoeud
);

configurerConstellationInit({
    obtenirRecordBiome: () => deps.obtenirRecordBiome?.(),
    obtenirRecordNiveauBiome: () => deps.obtenirRecordNiveauBiome?.(),
    calculerEtoiles: (...args) => deps.calculerEtoiles?.(...args),
    formaterEtoiles: (...args) => deps.formaterEtoiles?.(...args),
    appliquerThemeBiome: (...args) => deps.appliquerThemeBiome?.(...args),
    ouvrirHistoireVersMonde: (...args) => deps.ouvrirHistoireVersMonde?.(...args),
    obtenirNiveauGlobal: () => deps.obtenirNiveauGlobal?.() ?? 0,
    obtenirBiomeActif: () => deps.obtenirBiomeActif?.(),
    lancerBiome: lancerBiomeSelectionne,
    ouvrirPanneauBiome: ouvrirPanneauBiomeConstellation,
    fermerPanneauBiome: fermerPanneauBiomeConstellation,
    masquerBarreModesBiome,
});

function traiterSelectionNoeud(noeud, _doubleTap = false) {
    if (!noeud) {
        definirBiomeHover(null);
        masquerInfoBiome();
        return;
    }

    if (noeud.verrouille) {
        noeud.flashRejet = performance.now();
        deps.sonMenu?.('menu_hover');
        mettreAJourInfoBiome(noeud.id);
        return;
    }

    definirBiomeChoisi(noeud.id);
    deps.definirBiomeActif(noeud.id);
    deps.sauvegarderBiomeActif(noeud.id);
    mettreAJourInfoBiome(noeud.id);
    const select = /** @type {HTMLSelectElement | null} */ (
        document.getElementById('sel-biome-clavier')
    );
    if (select && select.value !== noeud.id) select.value = noeud.id;
    deps.sonMenu?.('menu_hover');
}

export function configurerConstellation(configuration) {
    deps = configuration;
    configurerConstellationInit({
        obtenirRecordBiome: deps.obtenirRecordBiome,
        obtenirRecordNiveauBiome: deps.obtenirRecordNiveauBiome,
        calculerEtoiles: deps.calculerEtoiles,
        formaterEtoiles: deps.formaterEtoiles,
        appliquerThemeBiome: deps.appliquerThemeBiome,
        ouvrirHistoireVersMonde: deps.ouvrirHistoireVersMonde,
        obtenirNiveauGlobal: deps.obtenirNiveauGlobal,
        obtenirBiomeActif: deps.obtenirBiomeActif,
        lancerBiome: lancerBiomeSelectionne,
        ouvrirPanneauBiome: ouvrirPanneauBiomeConstellation,
        fermerPanneauBiome: fermerPanneauBiomeConstellation,
        masquerBarreModesBiome,
    });
}

export function demarrerConstellation() {
    arreterConstellation();
    initialiserPanneauDetail();
    if (!abonnementFermeturePanneauOk) {
        abonnementFermeturePanneauOk = true;
        abonnerFermeturePanneauDetail(() => {
            if (!panneauBiomeConstellationOuvert()) masquerBarreModesBiome();
        });
    }
    initConstellation(traiterSelectionNoeud);
    mettreAJourVisibiliteModesDebloques();
    void import('../ui/infobulles-contexte.js').then(({ proposerInfobulleOracleCoopExclusif }) =>
        proposerInfobulleOracleCoopExclusif()
    );
    void import('./mode-sprint.js').then(({ mettreAJourToggleSprint }) =>
        mettreAJourToggleSprint()
    );
    emettre('constellation:demarrer');
}

export function arreterConstellation() {
    emettre('constellation:arreter');
}

export function redimensionnerConstellation() {
    redimensionnerConstellationInit(traiterSelectionNoeud);
}

/** Le défi du jour impose son monde : on le montre dès que le défi est choisi. */
ecouter('defi:choisi', ({ biomeId }) => {
    const noeud = constellationNoeuds.find((n) => n.id === biomeId);
    if (noeud) traiterSelectionNoeud(noeud);
});

export function lancerBiomeSelectionne() {
    const biomeChoisi = obtenirBiomeChoisi();
    if (!biomeChoisi || !BIOMES[biomeChoisi]) return;
    if (!biomeEstDebloqueParHistoire(biomeChoisi)) return;
    deps.definirBiomeActif(biomeChoisi);
    deps.sauvegarderBiomeActif(biomeChoisi);
    if (deps.modeCoopEstActif?.()) {
        deps.demarrerCooperatif?.();
    } else {
        etat.defiJour = defiPourMonde(biomeChoisi);
        afficherTutorielLibreAvantPartie(() => deps.demarrerJeu());
    }
}
