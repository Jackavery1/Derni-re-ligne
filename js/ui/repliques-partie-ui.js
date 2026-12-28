/** ROBO et le Terminal commentent la partie : une phrase courte, rarement, jamais sur le plateau. */
import { t } from '../i18n/langue.js';
import { CONFIG } from '../config/config-jeu.js';
import { etat, store } from '../etat/store-jeu.js';
import { ecouter } from '../etat/bus-jeu.js';
import { modeArchiEnCours, modeCoopEnCours } from '../etat/registre-modes.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { obtenirEtatHistoirePersiste, persisterEtatHistoire } from '../histoire/histoire-etat.js';
import { cleSignal } from '../histoire/histoire-carnet.js';
import { chargerHistoireTextes } from '../io/charger-histoire-textes.js';
import { libelleCourtMission, libelleMission } from '../config/mission-config.js';
import { hauteurEmpilement } from '../logique/boss-attaques.js';
import { SEQUENCE_HISTOIRE } from '../histoire/histoire-donnees-exports.js';
import { afficherIntertitre } from './intertitre-ui.js';
import { afficherNotificationNiveau } from './ui-notifications.js';
import { annoncer } from './annonces.js';

const DUREE_AFFICHAGE_MS = 3600;
const DUREE_ETAPE_MS = 1800;
/** Un défi demande une phrase de plus à lire. */
const DUREE_ETAPE_DEFI_MS = 3000;
/** Un peu plus que l'attente avant le bilan, pour ne pas revoir la grille entre les deux. */
const DUREE_VICTOIRE_MS = 2700;
/** Un message de VERA se lit en jouant : il reste plus longtemps, selon sa longueur. */
const DUREE_PAR_LETTRE_MS = 65;
const DUREE_RADIO_MIN_MS = 2400;
const LETTRES_PAR_BULLE = 48;
const ATTENTE_PAUSE_MS = 300;
const NOMS = { robo: 'ROBO', systeme: 'TERMINAL', vera: 'VERA', distorsion: '???' };
/** Silence minimal avant une phrase ordinaire, puis avant une phrase importante. */
const SILENCE_MS = 14000;
const SILENCE_IMPORTANT_MS = 5000;

const SEUIL_DANGER = 0.75;
const SEUIL_SAUVE = 0.5;

/** @type {typeof import('../histoire-textes.js') | null} */
let _textes = null;
let _branche = false;
let _derniereMs = 0;
let _enDanger = false;
let _rouilleDite = false;
let _trous = 0;
/** @type {ReturnType<typeof setTimeout> | null} */
let _timer = null;
/** Suite d'un message radio en cours. @type {[string, string][]} */
let _radio = [];
/** Signal en cours : il ne compte comme lu qu'à sa dernière bulle. @type {string | null} */
let _signalEnCours = null;
/** @type {[string, string] | null} */
let _bulleRadio = null;
/** @type {Record<string, number[]>} */
const _pioches = {};

/** Tire une phrase sans répéter tant que la liste n'est pas épuisée. */
function _piocher(cle) {
    const liste = _textes?.REPLIQUES_PARTIE?.[cle];
    if (!liste?.length) return null;
    if (!_pioches[cle]?.length) _pioches[cle] = liste.map((_, i) => i);
    const [i] = _pioches[cle].splice(Math.floor(Math.random() * _pioches[cle].length), 1);
    return liste[i];
}

/** Cases vides sous un bloc. @param {(string | number)[][]} plateau */
export function compterTrous(plateau) {
    let trous = 0;
    for (let c = 0; c < CONFIG.colonnes; c++) {
        let couvert = false;
        for (let l = 0; l < CONFIG.lignes; l++) {
            if (plateau[l][c]) couvert = true;
            else if (couvert) trous++;
        }
    }
    return trous;
}

function _peutParler() {
    if (!etat.estEnCours || modeCoopEnCours() || modeArchiEnCours()) return false;
    // Les gardiens ont déjà leurs propres répliques.
    return !(modeHistoireEnCours() && store.histoire.boss.actif);
}

function _annonceEnCours() {
    return Boolean(document.querySelector?.('#zone-notifs-jeu > .visible:not(#notif-replique)'));
}

function _afficher([qui, texte], dureeMin = DUREE_AFFICHAGE_MS) {
    if (_timer) clearTimeout(_timer);
    // Une annonce tient déjà le haut de l'écran : la phrase attend son tour.
    if (_annonceEnCours()) {
        _timer = setTimeout(() => _afficher([qui, texte], dureeMin), ATTENTE_PAUSE_MS);
        return;
    }
    const zone = document.getElementById('notif-replique');
    const elQui = document.getElementById('notif-replique-qui');
    const elTexte = document.getElementById('notif-replique-texte');
    if (!zone || !elQui || !elTexte) return;
    zone.dataset.qui = qui;
    elQui.textContent = NOMS[qui] ?? 'ROBO';
    elTexte.textContent = texte;
    zone.classList.add('visible');
    const duree = Math.max(dureeMin, texte.length * DUREE_PAR_LETTRE_MS);
    _timer = setTimeout(_signalEnCours ? _suiteRadio : _masquer, duree);
}

function _suiteRadio() {
    if (etat.estEnPause) {
        // En pause, l'écran cache la bulle : on la remontre à la reprise.
        if (_bulleRadio) _radio.unshift(_bulleRadio);
        _bulleRadio = null;
        _timer = setTimeout(_suiteRadio, ATTENTE_PAUSE_MS);
        return;
    }
    _bulleRadio = _radio.shift() ?? null;
    if (!_bulleRadio || !_peutParler()) return _masquer();
    if (!_radio.length && _signalEnCours) _noterSignalLu(_signalEnCours);
    _derniereMs = Date.now();
    _afficher(_bulleRadio, DUREE_RADIO_MIN_MS);
}

function _noterSignalLu(cle) {
    const etatHist = obtenirEtatHistoirePersiste();
    etatHist.fragmentsVusIds = [...new Set([...(etatHist.fragmentsVusIds ?? []), cle])];
    persisterEtatHistoire(etatHist);
}

/** Coupe un message en bouts lisibles d'un coup d'œil, entre deux groupes de mots. @param {string} texte */
export function decouperRadio(texte) {
    const bouts = [''];
    for (const groupe of texte.split(/(?<=[.,!?:]) /)) {
        const suite = `${bouts.at(-1)} ${groupe}`.trim();
        if (bouts.at(-1) && suite.length > LETTRES_PAR_BULLE) bouts.push(groupe);
        else bouts[bouts.length - 1] = suite;
    }
    return bouts;
}

/** Message de VERA capté pendant la partie, une seule fois par monde. */
function _capterSignal(mondeId) {
    const cle = cleSignal(mondeId);
    const lignes = _textes?.FRAGMENTS_VERA_SIGNAL?.[cle];
    const etatHist = obtenirEtatHistoirePersiste();
    if (!lignes?.length || etatHist.fragmentsVusIds?.includes(cle) || !_peutParler()) return false;
    _signalEnCours = cle;
    // Le lecteur d'écran lit les messages de VERA ; les petites phrases, non.
    document.getElementById('notif-replique')?.setAttribute('aria-live', 'polite');
    _radio = lignes.flatMap(({ personnage, texte }) =>
        decouperRadio(texte).map((bout) => /** @type {[string, string]} */ ([personnage, bout]))
    );
    _suiteRadio();
    return true;
}

/** Ce que l'étape a de particulier, puis ce qu'il faut y faire. */
function _consigneEtape(suivi) {
    const etape = suivi.config.etapes[suivi.etape];
    const lignes = t('EFFACEZ {0} LIGNES', suivi.lignesObjectif);
    if (etape.maree) return `${t('LA GRILLE MONTE')}\n${lignes}`;
    if (etape.dossier) return `${t('PARTIE ABANDONNÉE À FINIR')}\n${lignes}`;
    return lignes;
}

function _annoncerEtape() {
    const suivi = store.histoire.difficulte;
    if (!suivi?.config?.etapes) return;
    const defi = suivi.mission ? `\n${libelleMission(suivi.mission)}` : '';
    afficherIntertitre({
        titre: t('ÉTAPE {0} SUR {1}', suivi.etape + 1, suivi.config.etapes.length),
        texte: _consigneEtape(suivi) + defi,
        dureeMs: defi ? DUREE_ETAPE_DEFI_MS : DUREE_ETAPE_MS,
        fige: true,
    });
}

function _surObjectifAtteint({ mondeId }) {
    _masquer();
    const monde = SEQUENCE_HISTOIRE.find((m) => m.id === mondeId);
    afficherIntertitre({
        titre: t('OBJECTIF ATTEINT !'),
        texte: monde?.nomAffiche ?? '',
        dureeMs: DUREE_VICTOIRE_MS,
        victoire: true,
    });
}

function _estDerniereEtape(suivi) {
    return suivi.etape === suivi.config.etapes.length - 1;
}

function _surEtape({ mondeId }) {
    _trous = compterTrous(etat.plateau);
    _enDanger = false;
    _rafraichirHudMission();
    _annoncerEtape();
    if (_estDerniereEtape(store.histoire.difficulte) && _capterSignal(mondeId)) return;
    _dire('etape', true);
}

function _masquer() {
    _radio = [];
    _bulleRadio = null;
    _signalEnCours = null;
    if (_timer) clearTimeout(_timer);
    _timer = null;
    const zone = document.getElementById('notif-replique');
    zone?.classList.remove('visible');
    zone?.setAttribute('aria-live', 'off');
}

/** @param {string} cle @param {boolean} [important] */
function _dire(cle, important = false) {
    // Rien ne coupe un message de VERA : le Terminal a promis.
    if (!_peutParler() || _signalEnCours) return;
    const ecart = Date.now() - _derniereMs;
    if (ecart < (important ? SILENCE_IMPORTANT_MS : SILENCE_MS)) return;
    const replique = _piocher(cle);
    if (!replique) return;
    _derniereMs = Date.now();
    _afficher(replique);
}

function _surDebutPartie() {
    _derniereMs = 0;
    _rouilleDite = false;
    _enDanger = false;
    _trous = compterTrous(etat.plateau);
    _masquer();
    void chargerHistoireTextes().then((textes) => {
        _textes = textes;
        const suivi = modeHistoireEnCours() ? store.histoire.difficulte : null;
        const enEtapes = Boolean(suivi?.config?.etapes);
        if (enEtapes) _annoncerEtape();
        const signalPossible = suivi && !suivi.boss && (!enEtapes || _estDerniereEtape(suivi));
        if (signalPossible && _capterSignal(suivi.mondeId)) return;
        _dire('debut', true);
    });
}

function _surLignes({ nbSupprimees }) {
    if (nbSupprimees >= 4) _dire('quadruple', true);
    else if (nbSupprimees === 3) _dire('triple');
}

function _surScore({ nbLignes }) {
    if (nbLignes > 0 && etat.combo >= 3) _dire('combo');
}

/** La première rouille de la partie s'explique ; ensuite les fissures parlent d'elles-mêmes. */
function _surRouille() {
    if (_rouilleDite) return;
    _rouilleDite = true;
    afficherNotificationNiveau(t('ÇA ROUILLE ! EFFACEZ CES BLOCS EN PREMIER'), {
        couleur: 'var(--orange)',
    });
}

function _surPiecePosee({ type }) {
    if (type !== 'verrou' || !_peutParler()) return;
    const hauteur = hauteurEmpilement(etat.plateau) / CONFIG.lignes;
    const trous = compterTrous(etat.plateau);
    const nouveauxTrous = trous - _trous;
    _trous = trous;

    if (!_enDanger && hauteur >= SEUIL_DANGER) {
        _enDanger = true;
        _dire('danger', true);
    } else if (_enDanger && hauteur <= SEUIL_SAUVE) {
        _enDanger = false;
        _dire('sauve', true);
    } else if (nouveauxTrous >= 2) {
        _dire('trou');
    }
}

function _rafraichirHudMission() {
    const zone = document.getElementById('hud-mission');
    if (!zone) return;
    const suivi = modeHistoireEnCours() ? store.histoire.difficulte : null;
    const mission = suivi?.mission;
    zone.classList.toggle('element-masque', !mission && !suivi?.maree);
    zone.classList.toggle('hud-mission-accomplie', Boolean(mission?.accomplie));
    const libelle = document.getElementById('hud-mission-libelle');
    const valeur = document.getElementById('hud-mission-valeur');
    if (suivi?.maree && !mission) {
        if (libelle) libelle.textContent = t('LA GRILLE MONTE');
        if (valeur) valeur.textContent = t('DANS {0}', suivi.maree.reste);
        return;
    }
    if (!mission) return;
    if (libelle) libelle.textContent = libelleCourtMission(mission);
    if (valeur) {
        valeur.textContent = mission.accomplie
            ? t('FINI')
            : `${mission.progres} / ${mission.valeur}`;
    }
}

function _surMissionProgres({ avant, progres, valeur }) {
    _rafraichirHudMission();
    if (avant < valeur / 2 && progres >= valeur / 2) _dire('mission');
}

function _surMissionAccomplie({ mondeId, lignesOffertes, dossier }) {
    _rafraichirHudMission();
    const gain = lignesOffertes > 0 ? t(' −{0} LIGNES', lignesOffertes) : '';
    if (!dossier) {
        afficherNotificationNiveau(t('DÉFI RÉUSSI !{0}', gain));
        annoncer(t('Défi réussi'));
        return;
    }
    afficherNotificationNiveau(t('DOSSIER CLOS !{0}', gain));
    annoncer(t('Mission accomplie, dossier clos'));
    void import('../codex.js').then((m) => m.planifierVerifierCodex());
    const replique = _textes?.REPLIQUES_DOSSIERS?.[mondeId];
    if (!replique || _signalEnCours) return;
    _derniereMs = Date.now();
    _afficher(replique);
}

export function initialiserRepliquesPartie() {
    if (_branche) return;
    _branche = true;
    ecouter('partie:rendu-ui', () => {
        _rafraichirHudMission();
        _surDebutPartie();
    });
    ecouter('lignes:effacees', _surLignes);
    ecouter('score:maj', _surScore);
    ecouter('piece:son', _surPiecePosee);
    ecouter('partie:level-up-temps', () => _dire('niveau'));
    ecouter('musique:section', ({ section }) => {
        if (section === 'refrain') _dire('refrain', true);
        else if (section === 'montee' || section === 'pont') _dire(section);
    });
    ecouter('mission:progres', _surMissionProgres);
    ecouter('mission:accomplie', _surMissionAccomplie);
    ecouter('rouille:apparue', _surRouille);
    ecouter('monde:etape', _surEtape);
    ecouter('monde:objectif-atteint', _surObjectifAtteint);
    ecouter('maree:compte', _rafraichirHudMission);
    ecouter('partie:finie', _masquer);
}
