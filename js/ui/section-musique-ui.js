/** Affichage de la section musicale en cours : liseré du plateau, jauge et annonces. */
import { t } from '../i18n/langue.js';
import { ecouter } from '../etat/bus-jeu.js';
import { afficherNotificationNiveau } from './ui-notifications.js';

const LIBELLES = {
    intro: 'INTRO',
    couplet: t('COUPLET'),
    montee: t('ÇA MONTE'),
    refrain: t('SURTENSION · POINTS ×2'),
    pont: t('ACCALMIE'),
};

let _branche = false;
let _dernierPourcent = -1;

function _texteMenace(menace) {
    return t('INTERFÉRENCE : EFFACEZ {0} LIGNE{1}', menace, menace > 1 ? 'S' : '');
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
                ? t('SURTENSION ! +{0} RANGÉE{1}', interferences, interferences > 1 ? 'S' : '')
                : t('SURTENSION !')
        );
    }
}

function _surMenace({ menace }) {
    if (menace > 0) {
        _afficherLibelle('montee', menace);
        return;
    }
    const el = document.getElementById('section-musique-libelle');
    if (el) el.textContent = t('INTERFÉRENCE BLOQUÉE !');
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
