/** Bouton « Partager » de l'écran de fin : feuille de partage du téléphone, sinon téléchargement. */
import { LOCALE, t } from '../i18n/langue.js';
import { BIOMES } from '../config/biomes.js';
import { etat, obtenirBiomeActif, store } from '../etat/store-jeu.js';
import { ecouter } from '../etat/bus-jeu.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { SEQUENCE_HISTOIRE } from '../histoire/histoire-donnees-exports.js';
import { chargerHistoireTextes } from '../io/charger-histoire-textes.js';
import { logger } from '../io/logger.js';
import { formaterTemps } from '../logique/formatage.js';
import { modeDifficulte } from '../logique/mode-difficulte.js';
import { obtenirTempsEcoule } from '../logique/temps-partie.js';
import { defiEnCours, sprintEnCours } from '../logique/objectif-libre.js';

const NOM_FICHIER = 'derniere-ligne.png';
const LIBELLE_BOUTON = t('PARTAGER');

/** @type {Omit<import('../rendu/carte-partage.js').DonneesPartage, 'phrase'> | null} */
let _derniere = null;
let _branche = false;
let _enCours = false;

function _lieu() {
    const monde = modeHistoireEnCours()
        ? SEQUENCE_HISTOIRE.find((m) => m.id === store.histoire.mondeActuel)
        : null;
    return monde?.nomAffiche ?? BIOMES[obtenirBiomeActif()]?.nom ?? '';
}

function _mode() {
    if (modeHistoireEnCours()) return t('Histoire · mode {0}', modeDifficulte().nom.toLowerCase());
    if (defiEnCours()) return t('Défi du jour');
    return sprintEnCours() ? 'Sprint' : t('Sans fin');
}

/** Les chiffres sont relevés tout de suite : l'histoire peut continuer avant l'écran de fin. */
function _retenirPartie({ victoire = false, nouveauRecord = false, scoreFinal = 0 }) {
    _derniere = {
        victoire,
        record: nouveauRecord,
        lieu: _lieu().toUpperCase(),
        mode: _mode(),
        score: scoreFinal.toLocaleString(LOCALE),
        lignes: String(etat.lignes),
        temps: formaterTemps(obtenirTempsEcoule()),
    };
    _ecrireBouton(LIBELLE_BOUTON);
}

function _ecrireBouton(texte) {
    const btn = document.getElementById('btn-partager');
    if (btn) btn.textContent = texte;
}

async function _choisirPhrase(partie) {
    const { PHRASES_PARTAGE } = await chargerHistoireTextes();
    const cle = partie.record ? 'record' : partie.victoire ? 'victoire' : 'defaite';
    const phrases = PHRASES_PARTAGE[cle];
    return phrases[Math.floor(Math.random() * phrases.length)];
}

function _telecharger(blob) {
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(blob);
    lien.download = NOM_FICHIER;
    lien.click();
    setTimeout(() => URL.revokeObjectURL(lien.href), 5000);
}

/**
 * @param {File} fichier
 * @returns {Promise<boolean>} faux si le navigateur ne partage pas ou refuse (préparation trop longue)
 */
async function _partagerFichier(fichier) {
    if (!navigator.canShare?.({ files: [fichier] })) return false;
    try {
        await navigator.share({ files: [fichier], title: 'Dernière Ligne' });
        return true;
    } catch (err) {
        // Fermer la feuille de partage n'est pas une erreur.
        return /** @type {Error} */ (err)?.name === 'AbortError';
    }
}

export async function partagerPartie() {
    if (!_derniere || _enCours) return;
    _enCours = true;
    try {
        const { creerImagePartage } = await import('../rendu/carte-partage.js');
        const blob = await creerImagePartage({
            ..._derniere,
            phrase: await _choisirPhrase(_derniere),
        });
        if (!blob) throw new Error('image vide');
        const fichier = new File([blob], NOM_FICHIER, { type: 'image/png' });
        if (!(await _partagerFichier(fichier))) {
            _telecharger(blob);
            _ecrireBouton(t('IMAGE ENREGISTRÉE'));
        }
    } catch (err) {
        logger.warn('[partage] image impossible :', err);
        _ecrireBouton(t('PARTAGE IMPOSSIBLE'));
    } finally {
        _enCours = false;
    }
}

export function initialiserPartagePartie() {
    if (_branche) return;
    _branche = true;
    ecouter('partie:finie', (payload) => _retenirPartie(payload ?? {}));
}
