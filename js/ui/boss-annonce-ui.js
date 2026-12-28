/** Annonce des attaques d'un gardien, en haut de l'écran : avant qu'elles tombent, puis tant qu'elles durent. */
import { t } from '../i18n/langue.js';
import { store } from '../etat/store-jeu.js';
import { obtenirInfobulleAttaqueBoss } from '../histoire/histoire-map-briefings-boss.js';

/** Effets qui durent, dans l'ordre où ils gênent le plus. */
const EFFETS = [
    ['inverser_controles', 'timerControlesInverses'],
    ['distorsion_plateau', 'timerDistorsion'],
    ['faux_fantome', 'timerFauxFantome'],
    ['colonne_gelee', 'timerDegelMs'],
];

/** @param {string} type @param {number} sens */
function _consigne(type, sens) {
    if (type !== 'distorsion_plateau') return obtenirInfobulleAttaqueBoss(type)?.texte ?? '';
    return sens > 0
        ? t('Chaque pièce posée glisse d’une case vers la droite ▶')
        : t('◀ Chaque pièce posée glisse d’une case vers la gauche');
}

/** @returns {{ type: string, sens: number, restantMs: number, enCours: boolean } | null} */
export function attaqueAAnnoncer() {
    const { actif, vaincu, annonce, timerAttaque, effets } = store.histoire.boss;
    if (!actif || vaincu) return null;
    if (annonce) {
        const sens = annonce.cible[0];
        return { type: annonce.type, sens, restantMs: timerAttaque, enCours: false };
    }
    for (const [type, minuterie] of EFFETS) {
        if (effets[minuterie] > 0) {
            const sens = effets.decalageDistorsion;
            return { type, sens, restantMs: effets[minuterie], enCours: true };
        }
    }
    return null;
}

/** @param {string} id @param {string} texte */
function _ecrire(id, texte) {
    const el = document.getElementById(id);
    if (el && el.textContent !== texte) el.textContent = texte;
}

export function mettreAJourAnnonceAttaque() {
    if (typeof document === 'undefined') return;
    const zone = document.getElementById('annonce-attaque');
    if (!zone) return;
    const attaque = attaqueAAnnoncer();
    zone.classList.toggle('visible', Boolean(attaque));
    if (!attaque) return;
    zone.classList.toggle('en-cours', attaque.enCours);
    const titre = obtenirInfobulleAttaqueBoss(attaque.type)?.titre ?? '';
    const secondes = Math.max(1, Math.ceil(attaque.restantMs / 1000));
    _ecrire(
        'attaque-titre',
        attaque.enCours
            ? t('{0} : ENCORE {1} s', titre, secondes)
            : t('⚠ {0} DANS {1} s', titre, secondes)
    );
    _ecrire('attaque-texte', _consigne(attaque.type, attaque.sens));
}
