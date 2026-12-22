/** Affichage de la section musicale en cours : liseré du plateau, jauge et annonces. */
import { ecouter } from '../etat/bus-jeu.js';
import { afficherNotificationNiveau } from './ui-notifications.js';

const LIBELLES = {
    intro: 'INTRO',
    couplet: 'COUPLET',
    montee: 'ÇA MONTE',
    refrain: 'SURTENSION · POINTS ×2',
    pont: 'ACCALMIE',
};

let _branche = false;
let _dernierPourcent = -1;

function _texteMenace(menace) {
    return `INTERFÉRENCE : EFFACEZ ${menace} LIGNE${menace > 1 ? 'S' : ''}`;
}

function _afficherLibelle(section, menace) {
    const el = document.getElementById('section-musique-libelle');
    if (!el) return;
    el.textContent =
        section === 'montee' && menace > 0 ? _texteMenace(menace) : (LIBELLES[section] ?? '');
}

function _surSection({ section, menace = 0, interferences = 0 }) {
    const zone = document.getElementById('zone-jeu');
    if (!zone) return;
    if (!section) {
        delete zone.dataset.section;
        return;
    }
    zone.dataset.section = section;
    _dernierPourcent = -1;
    _afficherLibelle(section, menace);
    if (section === 'refrain') {
        afficherNotificationNiveau(
            interferences > 0
                ? `SURTENSION ! +${interferences} RANGÉE${interferences > 1 ? 'S' : ''}`
                : 'SURTENSION !'
        );
    }
}

function _surMenace({ menace }) {
    if (menace > 0) {
        _afficherLibelle('montee', menace);
        return;
    }
    const el = document.getElementById('section-musique-libelle');
    if (el) el.textContent = 'INTERFÉRENCE BLOQUÉE !';
}

function _surProgression({ progression }) {
    const pourcent = Math.round(progression * 50) * 2;
    if (pourcent === _dernierPourcent) return;
    _dernierPourcent = pourcent;
    document
        .getElementById('section-musique')
        ?.style.setProperty('--section-progression', `${pourcent}%`);
}

export function initialiserUiSectionMusique() {
    if (_branche) return;
    _branche = true;
    ecouter('musique:section', _surSection);
    ecouter('musique:menace', _surMenace);
    ecouter('musique:progression', _surProgression);
}
