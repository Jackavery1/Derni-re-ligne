import { LOCALE, t } from '../i18n/langue.js';
import { chargerNiveauGlobal, chargerBiomeActif, obtenirRecordBiome } from '../io/progression.js';
import {
    etat,
    obtenirBiomeActif,
    obtenirDerniereSecondeTemps,
    definirBiomeActif,
    definirNiveauGlobal,
    definirDerniereSecondeTemps,
} from '../etat/store-jeu.js';
import { CONFIG } from '../config/config-jeu.js';
import { annoncer } from '../ui/annonces.js';
import { afficherNotificationNiveau } from '../ui/ui-notifications.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { obtenirSuiviDifficulte } from '../logique/gestionnaire-difficulte.js';
import { obtenirScoreAffiche } from '../logique/oracle-jeu.js';
import { obtenirTempsEcoule } from '../logique/temps-partie.js';
import { formaterTemps } from '../logique/formatage.js';
import { objectifLignesLibre } from '../logique/objectif-libre.js';

export { obtenirTempsEcoule, formaterTemps };

export function chargerProgression() {
    definirNiveauGlobal(chargerNiveauGlobal());
    definirBiomeActif(chargerBiomeActif());
}

export function mettreAJourAffichageRecord() {
    const el = document.getElementById('menu-record-val');
    if (el) el.textContent = obtenirRecordBiome(obtenirBiomeActif()).toLocaleString(LOCALE);
}

export function mettreAJourAffichageTemps() {
    const sec = Math.floor(obtenirTempsEcoule() / 1000);
    if (sec === obtenirDerniereSecondeTemps()) return;
    definirDerniereSecondeTemps(sec);
    const el = document.getElementById('affichage-temps');
    if (el) el.textContent = formaterTemps(obtenirTempsEcoule());
}

/** En campagne, le compteur montre la vitesse de chute : il le dit, sauf si le monde l'a rebaptisé. */
function _nommerCompteurNiveau(enCampagne, zone = '#interface-jeu') {
    const label = document.querySelector?.(`${zone} [data-label="niveau"]`);
    if (!label) return;
    const [avant, apres] = enCampagne ? [t('NIVEAU'), t('VITESSE')] : [t('VITESSE'), t('NIVEAU')];
    if (label.textContent === avant) label.textContent = apres;
}

/**
 * Même compteur que pendant la partie, pour la pause et l'écran de fin.
 * @param {string} zone sélecteur de l'écran
 * @param {HTMLElement | null} elValeur
 */
export function afficherCompteurNiveau(zone, elValeur) {
    const suivi = modeHistoireEnCours() ? obtenirSuiviDifficulte() : null;
    const enCampagne = suivi?.actif === true;
    if (elValeur) elValeur.textContent = String(enCampagne ? suivi.palierCourant : etat.niveau);
    _nommerCompteurNiveau(enCampagne, zone);
}

/** @param {number} score @param {ReturnType<typeof obtenirSuiviDifficulte> | null} suiviHistoire */
function _annoncerStats(score, suiviHistoire) {
    annoncer(
        suiviHistoire?.actif
            ? t(
                  'Score {0}, {1} lignes, vitesse palier {2}',
                  score.toLocaleString(LOCALE),
                  etat.lignes,
                  suiviHistoire.palierCourant
              )
            : t(
                  'Score {0}, {1} lignes, niveau {2}',
                  score.toLocaleString(LOCALE),
                  etat.lignes,
                  etat.niveau
              )
    );
}

function _texteLignesEtape(suivi) {
    const lignes = t('{0} / {1} LIGNES', suivi.lignesEffacees, suivi.lignesObjectif);
    const nb = suivi.config?.etapes?.length;
    return nb ? `${t('ÉTAPE {0}/{1}', suivi.etape + 1, nb)}\n${lignes}` : lignes;
}

export function rafraichirStats() {
    const score = obtenirScoreAffiche();
    const suiviHistoire = modeHistoireEnCours() ? obtenirSuiviDifficulte() : null;
    const niveauAffiche = suiviHistoire?.actif
        ? String(suiviHistoire.palierCourant)
        : String(etat.niveau);
    _nommerCompteurNiveau(suiviHistoire?.actif === true);
    const ids = {
        'affichage-score': score.toLocaleString(LOCALE),
        'affichage-lignes': String(etat.lignes),
        'affichage-niveau': niveauAffiche,
    };
    for (const [id, valeur] of Object.entries(ids)) {
        const el = document.getElementById(id);
        if (!el) continue;
        el.textContent = valeur;
        if (id === 'affichage-niveau' && suiviHistoire?.actif) {
            el.title = t('Palier de vitesse de chute (1 = lent, 20 = très rapide)');
        }
        el.classList.remove('anime');
        void el.offsetWidth;
        el.classList.add('anime');
        setTimeout(() => el.classList.remove('anime'), 150);
    }

    _annoncerStats(score, suiviHistoire);

    const lignesParNiveau = CONFIG.lignesParNiveau;
    const modNiveau = etat.lignes % lignesParNiveau;
    const lignesRestantes = modNiveau === 0 ? lignesParNiveau : lignesParNiveau - modNiveau;
    const suiviLignes =
        suiviHistoire?.actif && !suiviHistoire.boss && !suiviHistoire.zen ? suiviHistoire : null;
    const objectifLibre = objectifLignesLibre();
    const elRestant = document.getElementById('affichage-restant');
    if (elRestant) {
        if (modeHistoireEnCours()) {
            elRestant.textContent = suiviLignes ? _texteLignesEtape(suiviLignes) : '';
        } else if (objectifLibre > 0) {
            elRestant.textContent = t(
                '{0} / {1} LIGNES',
                Math.min(etat.lignes, objectifLibre),
                objectifLibre
            );
        } else {
            elRestant.textContent = t('{0} ▸ NIV.{1}', lignesRestantes, etat.niveau + 1);
        }
    }

    const elBarre = document.getElementById('barre-progression-fill');
    if (elBarre) {
        if (modeHistoireEnCours()) {
            const part = suiviLignes
                ? suiviLignes.lignesEffacees / Math.max(1, suiviLignes.lignesObjectif)
                : 0;
            elBarre.style.setProperty('--barre-progression-pct', `${Math.min(100, part * 100)}%`);
        } else if (objectifLibre > 0) {
            const part = Math.min(1, etat.lignes / objectifLibre);
            elBarre.style.setProperty('--barre-progression-pct', `${part * 100}%`);
        } else {
            elBarre.style.setProperty(
                '--barre-progression-pct',
                `${(modNiveau / lignesParNiveau) * 100}%`
            );
        }
    }

    if (modeHistoireEnCours()) {
        void import('../ui/ui-objectifs-hud.js').then(({ rafraichirHudObjectifsHistoire }) =>
            rafraichirHudObjectifsHistoire()
        );
    }
}

export function afficherNotifNiveau() {
    afficherNotificationNiveau(t('NIVEAU {0} !', etat.niveau));
    annoncer(t('Niveau {0} atteint', etat.niveau));
}
