import { obtenirHistoireTextesSync } from '../io/charger-histoire-textes.js';
import {
    afficherVictoireBoss,
    afficherTransitionChapitre,
    afficherJournalVera,
    declencherFin,
    obtenirTransitionApresVictoire,
    obtenirTypeFin,
    typeFinVersCleBoss,
    afficherDecouverteLabo,
    obtenirCutscenePostMonde,
} from './histoire-narratif.js';
import { store } from '../etat/store-jeu.js';
import { obtenirEtatHistoirePersiste } from './histoire-etat.js';
import { sauvegarderEtatHistoire } from '../io/progression.js';
import { logger } from '../io/logger.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { creerFile } from './file-narrative.js';
import { extraireLignesCutscene } from './histoire-cutscene-moteur.js';
import { SCENE_DEFAUT_INTERLUDE, SCENE_DEFAUT_POST_MONDE } from './histoire-narratif-scenes.js';
import { JOURNAUX_VERA } from '../histoire/histoire-donnees-exports.js';
const INTERLUDES_PAR_MONDE = {
    monde_prologue: 'interlude_terminal',
    monde_lave: 'interlude_dossiers',
    monde_rouille: 'interlude_gardiens',
    monde_ocean: 'interlude_chanson',
    monde_foret: 'interlude_coquillettes',
    monde_glace: 'interlude_ailleurs',
    monde_desert: 'interlude_desert',
    monde_eclipse: 'interlude_elle',
    monde_cyber: 'interlude_tasse',
    monde_fuochi: 'interlude_canal',
    monde_cosmos: 'interlude_regle_quatre',
    monde_vide: 'interlude_veille',
};

export const CLE_FRAGMENT_PAR_MONDE = {
    monde_prologue: 'apres_prologue',
    monde_ocean: 'apres_ocean',
    monde_foret: 'apres_foret',
    monde_glace: 'apres_glace',
    monde_desert: 'apres_desert',
    monde_eclipse: 'apres_eclipse',
    monde_lave: 'apres_lave',
    monde_rouille: 'apres_rouille',
    monde_cyber: 'apres_cyber',
    monde_fuochi: 'apres_fuochi',
    monde_cosmos: 'apres_cosmos',
    monde_vide: 'apres_vide',
    monde_miroir: 'apres_miroir',
    monde_trame: 'apres_trame',
    monde_paradoxe: 'apres_paradoxe',
};

function obtenirEtatHistoire() {
    return obtenirEtatHistoirePersiste();
}

function trouverJournal(id) {
    return JOURNAUX_VERA.find((j) => j.id === id) ?? null;
}

function _conditionLaboCyber(monde, etatHist) {
    const triplesPersistes = etatHist.conditionsMiroir?.tetrisTriplesCyber ?? 0;
    const triplesSession = store.histoire.mecaniques?.cyberTetrisConsecutifs ?? 0;
    return (
        monde.biomeId === 'cyber' &&
        (triplesPersistes >= 3 || triplesSession >= 3) &&
        !etatHist.laboDecouvert
    );
}

function _preparerDecouverteLabo(etatHist) {
    etatHist.laboDecouvert = true;
    sauvegarderEtatHistoire(etatHist);
    store.histoire.etat = etatHist;

    const j7 = trouverJournal('journal_7');
    if (j7 && !etatHist.journauxTrouves.includes('journal_7')) {
        etatHist.journauxTrouves.push('journal_7');
        sauvegarderEtatHistoire(etatHist);
        store.histoire.etat = etatHist;
        store.histoire.dernierJournal = j7;
    }
}

function _conditionFragment(mondeId) {
    const cleFragment = CLE_FRAGMENT_PAR_MONDE[mondeId];
    if (!cleFragment) return false;
    try {
        const { FRAGMENTS_VERA_SIGNAL } = obtenirHistoireTextesSync();
        if (!FRAGMENTS_VERA_SIGNAL[cleFragment]) return false;
    } catch {
        return false;
    }
    const etatHist = obtenirEtatHistoire();
    return !etatHist.fragmentsVusIds?.includes(cleFragment);
}

function _executerFragmentVera(mondeId, suivant) {
    const cleFragment = CLE_FRAGMENT_PAR_MONDE[mondeId];
    const { FRAGMENTS_VERA_SIGNAL } = obtenirHistoireTextesSync();
    const etatHist = obtenirEtatHistoire();
    if (!etatHist.fragmentsVusIds) etatHist.fragmentsVusIds = [];
    etatHist.fragmentsVusIds.push(cleFragment);
    sauvegarderEtatHistoire(etatHist);
    store.histoire.etat = etatHist;

    const fragment = FRAGMENTS_VERA_SIGNAL[cleFragment];
    const scene = SCENE_DEFAUT_POST_MONDE[mondeId] ?? 'labo';
    const lignes = Array.isArray(fragment)
        ? fragment.map((l) => (l?.scene ? l : { ...l, scene }))
        : fragment;
    const entree = Array.isArray(fragment) ? { scene, lignes } : fragment;
    try {
        void import('./histoire-manager-ui.js')
            .then(({ afficherCutsceneHistoire }) => {
                afficherCutsceneHistoire(entree, null, suivant);
            })
            .catch((err) => {
                logger.warn('[histoire] fragment VERA indisponible :', err);
                suivant();
            });
    } catch (err) {
        logger.warn('[histoire] erreur fragment VERA :', err);
        suivant();
    }
}

function _conditionInterlude(mondeId, premiereCompletion) {
    if (!modeHistoireEnCours() || !premiereCompletion) return false;
    const cleInterlude = INTERLUDES_PAR_MONDE[mondeId];
    if (!cleInterlude) return false;
    const etatHist = obtenirEtatHistoire();
    if (etatHist.interludesVusIds?.includes(cleInterlude)) return false;
    try {
        const interlude = obtenirHistoireTextesSync().INTERLUDES?.[cleInterlude];
        return extraireLignesCutscene(interlude).length > 0;
    } catch {
        return false;
    }
}

function _normaliserEntreeInterlude(cleInterlude) {
    const interlude = obtenirHistoireTextesSync().INTERLUDES?.[cleInterlude];
    const scene = SCENE_DEFAUT_INTERLUDE[cleInterlude];
    if (!interlude || !scene) return null;
    if (Array.isArray(interlude)) {
        return { scene, lignes: interlude };
    }
    if (interlude.scene) return interlude;
    return { scene, lignes: interlude.lignes ?? [] };
}

/** Post-monde joué avant la transition sur le prologue uniquement (motif « satisfaction »). */
function _conditionCutscenePostMonde(mondeId, premiereCompletion) {
    if (!obtenirCutscenePostMonde(mondeId, premiereCompletion)) return false;
    if (mondeId === 'monde_prologue') return true;
    return !obtenirTransitionApresVictoire(mondeId);
}

function _executerInterlude(mondeId, suivant) {
    const cleInterlude = INTERLUDES_PAR_MONDE[mondeId];
    const entree = _normaliserEntreeInterlude(cleInterlude);
    const etatHist = obtenirEtatHistoire();
    if (!etatHist.interludesVusIds) etatHist.interludesVusIds = [];
    etatHist.interludesVusIds.push(cleInterlude);
    sauvegarderEtatHistoire(etatHist);
    store.histoire.etat = etatHist;

    if (!entree) {
        suivant();
        return;
    }

    try {
        void import('./histoire-manager-ui.js')
            .then(({ afficherCutsceneHistoire }) => {
                afficherCutsceneHistoire(entree, null, suivant);
            })
            .catch((err) => {
                logger.warn('[histoire] interlude indisponible :', err);
                suivant();
            });
    } catch (err) {
        logger.warn('[histoire] erreur interlude :', err);
        suivant();
    }
}

export function declencherNarratifPostMonde(monde, etatHist, premiereCompletion, etoilesFin) {
    if (!modeHistoireEnCours()) return;

    const file = creerFile(`post-monde:${monde.id}`);

    file.ajouter({
        id: 'recap_etoiles',
        executer: (suivant) => {
            void import('../ui/ui-panneau-objectifs.js').then(({ afficherRecapAvantNarratif }) =>
                afficherRecapAvantNarratif(monde, etoilesFin, suivant)
            );
        },
    });

    file.ajouter({
        id: 'labo_cyber',
        condition: () => _conditionLaboCyber(monde, obtenirEtatHistoire()),
        executer: (suivant) => {
            const etat = obtenirEtatHistoire();
            _preparerDecouverteLabo(etat);
            afficherDecouverteLabo(suivant);
        },
    });

    file.ajouter({
        id: 'victoire_boss',
        condition: () => Boolean(monde.estBoss && monde.bossId),
        executer: (suivant) => {
            if (monde.bossId === 'distorsion') {
                const typeFin = obtenirTypeFin();
                afficherVictoireBoss(monde.bossId, typeFinVersCleBoss(typeFin), () => {
                    declencherFin(typeFin);
                });
                return;
            }
            afficherVictoireBoss(monde.bossId, 'normal', suivant);
        },
    });

    file.ajouter({
        id: 'journal',
        condition: () => Boolean(store.histoire.dernierJournal),
        executer: (suivant) => {
            const journal = store.histoire.dernierJournal;
            store.histoire.dernierJournal = null;
            afficherJournalVera(journal, suivant);
        },
    });

    file.ajouter({
        id: 'cutscene_post_monde',
        condition: () => _conditionCutscenePostMonde(monde.id, premiereCompletion),
        executer: (suivant) => {
            const postMonde = obtenirCutscenePostMonde(monde.id, premiereCompletion);
            void import('./histoire-manager-ui.js')
                .then(({ afficherCutsceneHistoire }) => {
                    afficherCutsceneHistoire(postMonde, null, suivant);
                })
                .catch((err) => {
                    logger.warn('[histoire] cutscene post-monde indisponible :', err);
                    suivant();
                });
        },
    });

    file.ajouter({
        id: 'fragment',
        condition: () => _conditionFragment(monde.id),
        executer: (suivant) => _executerFragmentVera(monde.id, suivant),
    });

    file.ajouter({
        id: 'interlude',
        condition: () => _conditionInterlude(monde.id, premiereCompletion),
        executer: (suivant) => _executerInterlude(monde.id, suivant),
    });

    file.ajouter({
        id: 'transition_chapitre',
        condition: () => Boolean(obtenirTransitionApresVictoire(monde.id)),
        executer: (suivant) => {
            const cleTrans = obtenirTransitionApresVictoire(monde.id);
            afficherTransitionChapitre(cleTrans, suivant);
        },
    });

    file.ajouter({
        id: 'suite_campagne',
        executer: (suivant) => {
            void import('./histoire-session.js')
                .then(({ enchainerCampagneApresMonde }) => enchainerCampagneApresMonde(monde.id))
                .then(() => suivant())
                .catch((err) => {
                    logger.warn('[histoire] suite campagne indisponible :', err);
                    suivant();
                });
        },
    });

    file.demarrer();
}
