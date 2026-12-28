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
    const reste = Math.max(0, suivi.lignesObjectif - suivi.lignesEffacees);
    const lignes = reste === 1 ? t('ENCORE 1 LIGNE') : t('ENCORE {0} LIGNES', reste);
    const nb = suivi.config?.etapes?.length;
    return nb ? `${t('ÉTAPE {0}/{1}', suivi.etape + 1, nb)}\n${lignes}` : lignes;
}

/** Ce qu'il reste à faire, en toutes lettres et en part de barre (0 à 1). @param {any} suivi */
function _avancement(suivi) {
    if (modeHistoireEnCours()) {
        if (!suivi?.actif || suivi.boss || suivi.zen) return { texte: '', part: 0 };
        return {
            texte: _texteLignesEtape(suivi),
            part: suivi.lignesEffacees / Math.max(1, suivi.lignesObjectif),
        };
    }
    const objectif = objectifLignesLibre();
    if (objectif > 0) {
        const faites = Math.min(etat.lignes, objectif);
        return { texte: t('{0} / {1} LIGNES', faites, objectif), part: faites / objectif };
    }
    const parNiveau = CONFIG.lignesParNiveau;
    const faites = etat.lignes % parNiveau;
    return {
        texte: t('{0} ▸ NIV.{1}', parNiveau - faites, etat.niveau + 1),
        part: faites / parNiveau,
    };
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

    const { texte, part } = _avancement(suiviHistoire);
    const elRestant = document.getElementById('affichage-restant');
    if (elRestant) elRestant.textContent = texte;
    document
        .getElementById('barre-progression-fill')
        ?.style.setProperty('--barre-progression-pct', `${Math.min(1, part) * 100}%`);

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
