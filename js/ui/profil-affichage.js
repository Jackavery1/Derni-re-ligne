import { LOCALE, t } from '../i18n/langue.js';
import { dimensionnerCanvasNet } from '../logique/canvas-net.js';
import { BIOMES } from '../config/biomes.js';
import { etat } from '../etat/store-jeu.js';
import { obtenirCanvas } from '../logique/dom-utils.js';
import { obtenirResumeRecordsLocaux } from '../io/progression.js';
import { formaterTemps } from '../rendu/hud-jeu.js';
import { statsGlobales } from '../achievements.js';
import { oracle } from '../logique/oracle-jeu.js';
import { dessinerHeatmap, dessinerGrapheRythme, dessinerRadar } from '../rendu/profil-rendu.js';
import {
    donneesPartie,
    dernierProfil,
    calculerProfilStyle,
    genererTitreStyle,
    obtenirDonneesAffichage,
    obtenirNoteVera,
} from './profil-donnees.js';

/** Adapte le graphe à sa colonne, puis donne de quoi le dessiner en pixels CSS. */
function dessinerGraphe(idCanvas, dessiner, contenu) {
    const canvas = obtenirCanvas(idCanvas);
    const ctx = canvas?.getContext('2d');
    const parent = canvas?.parentElement;
    if (!canvas || !ctx || !parent) return;
    const style = getComputedStyle(parent);
    const paddingX = parseFloat(style.paddingLeft || '0') + parseFloat(style.paddingRight || '0');
    const w = Math.max(200, Math.floor(parent.clientWidth - paddingX));
    const h = Math.max(80, Math.floor((w * canvas.height) / canvas.width));
    dimensionnerCanvasNet(canvas, w, h);
    dessiner(ctx, w, h, contenu);
}

function afficherTableauRecordsLocaux() {
    const conteneur = document.getElementById('profil-records-table');
    if (!conteneur) return;

    conteneur.replaceChildren();
    const entetes = document.createElement('div');
    entetes.className = 'profil-records-ligne profil-records-entete';
    entetes.setAttribute('role', 'row');
    for (const label of [t('MONDE'), t('SANS FIN'), 'SPRINT']) {
        const cell = document.createElement('span');
        cell.className = 'profil-records-cell';
        cell.setAttribute('role', 'columnheader');
        cell.textContent = label;
        entetes.appendChild(cell);
    }
    conteneur.appendChild(entetes);

    for (const ligne of obtenirResumeRecordsLocaux()) {
        if (!ligne.debloque) continue;
        const row = document.createElement('div');
        row.className = 'profil-records-ligne';
        row.setAttribute('role', 'row');

        const nom = document.createElement('span');
        nom.className = 'profil-records-cell profil-records-nom';
        nom.setAttribute('role', 'cell');
        nom.textContent = ligne.nom;

        const marathon = document.createElement('span');
        marathon.className = 'profil-records-cell';
        marathon.setAttribute('role', 'cell');
        marathon.textContent = ligne.record > 0 ? ligne.record.toLocaleString(LOCALE) : '—';

        const sprint = document.createElement('span');
        sprint.className = 'profil-records-cell';
        sprint.setAttribute('role', 'cell');
        sprint.textContent = ligne.sprintMs > 0 ? formaterTemps(ligne.sprintMs) : '—';

        row.append(nom, marathon, sprint);
        conteneur.appendChild(row);
    }
}

function _remplirEnteteProfil(donnees, profil, titre, profilVide) {
    const elTitre = document.getElementById('profil-titre-style');
    const elBiome = document.getElementById('profil-biome-badge');
    const elNote = document.getElementById('profil-note-vera');
    const elVide = document.getElementById('profil-vide-msg');

    if (elTitre) elTitre.textContent = profilVide ? '' : titre;
    if (elVide) elVide.classList.toggle('element-masque', !profilVide);
    if (elNote) {
        if (profil && !profilVide) {
            elNote.textContent = obtenirNoteVera(profil);
            elNote.classList.remove('element-masque');
        } else {
            elNote.textContent = '';
            elNote.classList.add('element-masque');
        }
    }

    const biomeId = donnees.biomeId || dernierProfil.donnees.biomeId;
    if (elBiome) {
        const b = BIOMES[biomeId];
        elBiome.textContent = b && !profilVide ? b.nom.toUpperCase() : '';
    }
}

function _remplirStatsProfil(donnees) {
    const nb = donnees.timestampsVerrou.length;
    const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };
    set('pstat-pieces', String(nb));
    set('pstat-rotations', String(donnees.nbRotations));
    set('pstat-drops', String(donnees.nbHardDrops));
    set('pstat-holds', String(donnees.nbHolds));
    set('pstat-mouvements', String(donnees.nbMouvementsLateraux));

    const reactions = donnees.tempsReactions;
    const moyReact =
        reactions.length > 0
            ? Math.round(reactions.reduce((a, b) => a + b, 0) / reactions.length)
            : 0;
    set('pstat-reaction', `${moyReact}ms`);

    const wrapOracle = document.getElementById('pstat-oracle-wrap');
    const multOracle = oracle.actif
        ? oracle.multiplicateur
        : statsGlobales.oracleMeilleuresMult || 1;
    if (wrapOracle) {
        if (oracle.actif || statsGlobales.oraclePartiesJouees > 0) {
            wrapOracle.classList.remove('element-masque');
            set('pstat-oracle-mult', `×${multOracle.toFixed(1)}`);
        } else {
            wrapOracle.classList.add('element-masque');
        }
    }
}

export function afficherProfil() {
    if (typeof document === 'undefined') return;

    const donnees = obtenirDonneesAffichage();
    const lignesPartie = donnees.lignesPartie || 0;
    const profil =
        donnees === donneesPartie && donneesPartie.timestampsVerrou.length > 0
            ? calculerProfilStyle(donnees, lignesPartie || etat.lignes)
            : dernierProfil.profil || calculerProfilStyle(donnees, lignesPartie);

    const titre =
        donnees === donneesPartie && donneesPartie.timestampsVerrou.length > 0
            ? genererTitreStyle(profil)
            : dernierProfil.titreStyle || genererTitreStyle(profil);

    const profilVide = donnees.timestampsVerrou.length === 0;
    _remplirEnteteProfil(donnees, profil, titre, profilVide);
    _remplirStatsProfil(donnees);

    afficherTableauRecordsLocaux();

    document.querySelector('.profil-contenu')?.classList.toggle('profil-vide', profilVide);
    if (profilVide) return;

    requestAnimationFrame(() => {
        dessinerGraphe('canvas-heatmap', dessinerHeatmap, donnees);
        dessinerGraphe('canvas-rythme', dessinerGrapheRythme, donnees);
        dessinerGraphe('canvas-radar', dessinerRadar, profil);
    });
}
