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
    if (el) el.textContent = obtenirRecordBiome(obtenirBiomeActif()).toLocaleString('fr-FR');
}

export function mettreAJourAffichageTemps() {
    const sec = Math.floor(obtenirTempsEcoule() / 1000);
    if (sec === obtenirDerniereSecondeTemps()) return;
    definirDerniereSecondeTemps(sec);
    const el = document.getElementById('affichage-temps');
    if (el) el.textContent = formaterTemps(obtenirTempsEcoule());
}

export function rafraichirStats() {
    const score = obtenirScoreAffiche();
    const suiviHistoire = modeHistoireEnCours() ? obtenirSuiviDifficulte() : null;
    const niveauAffiche = suiviHistoire?.actif
        ? `P${suiviHistoire.palierCourant}`
        : String(etat.niveau);
    const ids = {
        'affichage-score': score.toLocaleString('fr-FR'),
        'affichage-lignes': String(etat.lignes),
        'affichage-niveau': niveauAffiche,
    };
    for (const [id, valeur] of Object.entries(ids)) {
        const el = document.getElementById(id);
        if (!el) continue;
        el.textContent = valeur;
        if (id === 'affichage-niveau' && suiviHistoire?.actif) {
            el.title = 'Palier de vitesse de chute (1 = lent, 20 = très rapide)';
        }
        el.classList.remove('anime');
        void el.offsetWidth;
        el.classList.add('anime');
        setTimeout(() => el.classList.remove('anime'), 150);
    }

    annoncer(
        suiviHistoire?.actif
            ? `Score ${score.toLocaleString('fr-FR')}, ${etat.lignes} lignes, vitesse palier ${suiviHistoire.palierCourant}`
            : `Score ${score.toLocaleString('fr-FR')}, ${etat.lignes} lignes, niveau ${etat.niveau}`
    );

    const lignesParNiveau = CONFIG.lignesParNiveau;
    const modNiveau = etat.lignes % lignesParNiveau;
    const lignesRestantes = modNiveau === 0 ? lignesParNiveau : lignesParNiveau - modNiveau;
    const suiviLignes =
        suiviHistoire?.actif && !suiviHistoire.boss && !suiviHistoire.zen ? suiviHistoire : null;
    const objectifLibre = objectifLignesLibre();
    const elRestant = document.getElementById('affichage-restant');
    if (elRestant) {
        if (modeHistoireEnCours()) {
            elRestant.textContent = suiviLignes
                ? `${suiviLignes.lignesEffacees} / ${suiviLignes.lignesObjectif} LIGNES`
                : '';
        } else if (objectifLibre > 0) {
            elRestant.textContent = `${Math.min(etat.lignes, objectifLibre)} / ${objectifLibre} LIGNES`;
        } else {
            elRestant.textContent = `${lignesRestantes} ▸ NIV.${etat.niveau + 1}`;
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
    afficherNotificationNiveau(`NIVEAU ${etat.niveau} !`);
    annoncer(`Niveau ${etat.niveau} atteint`);
}
