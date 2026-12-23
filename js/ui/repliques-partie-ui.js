/** ROBO et le Terminal commentent la partie : une phrase courte, rarement, jamais sur le plateau. */
import { t } from '../i18n/langue.js';
import { CONFIG } from '../config/config-jeu.js';
import { etat, store } from '../etat/store-jeu.js';
import { ecouter } from '../etat/bus-jeu.js';
import { modeArchiEnCours, modeCoopEnCours } from '../etat/registre-modes.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { chargerHistoireTextes } from '../io/charger-histoire-textes.js';
import { libelleCourtMission } from '../config/mission-config.js';
import { hauteurEmpilement } from '../logique/boss-attaques.js';
import { afficherNotificationNiveau } from './ui-notifications.js';
import { annoncer } from './annonces.js';

const DUREE_AFFICHAGE_MS = 3600;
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
let _trous = 0;
/** @type {ReturnType<typeof setTimeout> | null} */
let _timer = null;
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

function _afficher([qui, texte]) {
    const zone = document.getElementById('notif-replique');
    const elQui = document.getElementById('notif-replique-qui');
    const elTexte = document.getElementById('notif-replique-texte');
    if (!zone || !elQui || !elTexte) return;
    zone.dataset.qui = qui;
    elQui.textContent = qui === 'systeme' ? 'TERMINAL' : 'ROBO';
    elTexte.textContent = texte;
    zone.classList.add('visible');
    if (_timer) clearTimeout(_timer);
    _timer = setTimeout(_masquer, DUREE_AFFICHAGE_MS);
}

function _masquer() {
    if (_timer) clearTimeout(_timer);
    _timer = null;
    document.getElementById('notif-replique')?.classList.remove('visible');
}

/** @param {string} cle @param {boolean} [important] */
function _dire(cle, important = false) {
    if (!_peutParler()) return;
    const ecart = Date.now() - _derniereMs;
    if (ecart < (important ? SILENCE_IMPORTANT_MS : SILENCE_MS)) return;
    const replique = _piocher(cle);
    if (!replique) return;
    _derniereMs = Date.now();
    _afficher(replique);
}

function _surDebutPartie() {
    _derniereMs = 0;
    _enDanger = false;
    _trous = compterTrous(etat.plateau);
    _masquer();
    void chargerHistoireTextes().then((textes) => {
        _textes = textes;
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
    const mission = modeHistoireEnCours() ? store.histoire.difficulte?.mission : null;
    zone.classList.toggle('element-masque', !mission);
    if (!mission) return;
    zone.classList.toggle('hud-mission-accomplie', mission.accomplie);
    const libelle = document.getElementById('hud-mission-libelle');
    const valeur = document.getElementById('hud-mission-valeur');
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

function _surMissionAccomplie({ mondeId, lignesOffertes }) {
    _rafraichirHudMission();
    const gain = lignesOffertes > 0 ? t(' −{0} LIGNES', lignesOffertes) : '';
    afficherNotificationNiveau(t('DOSSIER CLOS !{0}', gain));
    annoncer(t('Mission accomplie, dossier clos'));
    void import('../codex.js').then((m) => m.planifierVerifierCodex());
    const replique = _textes?.REPLIQUES_DOSSIERS?.[mondeId];
    if (!replique) return;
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
    ecouter('partie:finie', _masquer);
}
