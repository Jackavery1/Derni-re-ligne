/** Après une défaite en campagne : un mot de ROBO ou du Terminal, puis un vrai conseil si ça coince. */
import { t } from '../i18n/langue.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { obtenirSuiviDifficulte } from '../logique/gestionnaire-difficulte.js';
import { modeDifficulte } from '../logique/mode-difficulte.js';

const ECART_PRESQUE = 3;
const DEFAITES_AVANT_CONSEIL = 2;

const REPLIQUES = {
    presqueUne: [
        t('ROBO : « Il manquait une ligne. Une ! Je l’ai vue, elle était là. »'),
        t('Terminal : « IL MANQUAIT UNE LIGNE. JE NE DIS RIEN. JE LE DIS TRÈS FORT. »'),
    ],
    presque: [
        t('ROBO : « Il manquait {0} lignes. On les voyait d’ici. »'),
        t('Terminal : « IL MANQUAIT {0} LIGNES. J’AVAIS DÉJÀ REMPLI LE FORMULAIRE DE VICTOIRE. »'),
    ],
    moitie: [
        t('ROBO : « On a fait plus de la moitié. Mes pieds sont fiers. »'),
        t('Terminal : « PLUS DE LA MOITIÉ. J’ARRONDIS EN VOTRE FAVEUR. UNE SEULE FOIS. »'),
    ],
    debut: [
        t('ROBO : « On recommence ? La grille est vide. C’est là qu’elle est la plus polie. »'),
        t('Terminal : « PARTIE COURTE. LE COMPTE RENDU AUSSI. »'),
    ],
};

/** Défaites d'affilée sur le même monde, depuis l'ouverture du jeu. */
let _monde = null;
let _defaites = 0;

/**
 * @param {number} faites
 * @param {number} objectif
 * @param {number} rang défaites déjà subies sur ce monde
 */
export function repliqueDefaite(faites, objectif, rang) {
    const manque = Math.max(1, objectif - faites);
    const cle =
        manque === 1
            ? 'presqueUne'
            : manque <= ECART_PRESQUE
              ? 'presque'
              : faites * 2 >= objectif
                ? 'moitie'
                : 'debut';
    const choix = REPLIQUES[cle];
    return choix[rang % choix.length].replace('{0}', String(manque));
}

/** @param {string} id @param {string} texte */
function _ecrire(id, texte) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = texte;
    el.classList.toggle('element-masque', !texte);
}

/** @param {boolean} victoire */
export function afficherConsolationDefaite(victoire) {
    const suivi = modeHistoireEnCours() ? obtenirSuiviDifficulte() : null;
    if (victoire || !suivi?.mondeId) {
        _monde = null;
        _defaites = 0;
        _ecrire('go-conseil', '');
        return;
    }
    if (_monde !== suivi.mondeId) {
        _monde = suivi.mondeId;
        _defaites = 0;
    }
    // Les gardiens ont leurs propres mots.
    if (!suivi.boss && !suivi.zen) {
        _ecrire(
            'go-boss-replique',
            repliqueDefaite(suivi.lignesEffacees, suivi.lignesObjectif, _defaites)
        );
    }
    _defaites++;
    const coince = _defaites >= DEFAITES_AVANT_CONSEIL && modeDifficulte().id !== 'facile';
    const conseils = [];
    if (suivi.etape > 0) {
        conseils.push(t('Reprise à l’étape {0} : ce qui est fait reste fait.', suivi.etape + 1));
    }
    if (coince) {
        conseils.push(
            t('Trop dur ? La difficulté se change depuis la carte, sans rien perdre de l’histoire.')
        );
    }
    _ecrire('go-conseil', conseils.join(' '));
}
