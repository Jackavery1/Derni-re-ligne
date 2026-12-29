/**
 * Le niveau suit la musique : la montée annonce, le refrain accélère (SURTENSION, points doublés,
 * interférences), le pont laisse respirer. Campagne uniquement.
 */
import { CONFIG } from '../config/config-jeu.js';
import { store, etat } from '../etat/store-jeu.js';
import { emettre } from '../etat/bus-jeu.js';
import { AudioMoteur } from '../audio/audio.js';
import { obtenirConfigMusiqueBiome } from '../audio/audio-fallback-biomes.js';
import { planSynthese, sectionAuTemps } from '../audio/sections-musique-plan.js';
import { monterMatricesRouille } from '../histoire/mecaniques-histoire-rouille.js';
import { estPositionValide } from './piece-jeu.js';
import { hauteurEmpilement } from './boss-attaques.js';
import { modeDifficulte } from './mode-difficulte.js';

export const COULEUR_INTERFERENCE = '#5b6488';
const MULT_PONT = 0.85;
/** Rangées libres à garder en haut : une interférence ne doit jamais faire perdre à elle seule. */
const MARGE_HAUT = 6;
/** Les morceaux rapides enchaînent les refrains : sans ce délai, le Cyber faisait monter deux fois
 * plus de rangées que ses voisins. */
const ECART_INTERFERENCES_S = 35;

/** @type {{ suivi: object | null, plan: any, temps: number, cle: string, menace: number, trou: number, prochaine: number }} */
const _s = { suivi: null, plan: null, temps: 0, cle: '', menace: 0, trou: 0, prochaine: 0 };

function _multiplicateur(type) {
    const surtension = modeDifficulte().surtension;
    if (type === 'refrain') return surtension;
    if (type === 'montee') return 1 + (surtension - 1) * 0.35;
    return type === 'pont' ? MULT_PONT : 1;
}

/** Rangées annoncées pour le prochain refrain (jamais contre un gardien, ni au prologue en douceur). */
function _interferencesPrevues(suivi) {
    if (suivi.boss || suivi.zen || _s.temps < _s.prochaine) return 0;
    const nb = Math.min(modeDifficulte().interferences, suivi.config?.interferencesMax ?? Infinity);
    return suivi.mondeId === 'monde_prologue' ? Math.max(0, nb - 1) : nb;
}

/**
 * Fait monter des rangées par le bas, sans jamais étouffer le joueur ni coincer sa pièce.
 * @param {number} nb
 * @param {number} trou colonne laissée libre
 * @returns {number} rangées réellement ajoutées
 */
export function monterInterferences(nb, trou) {
    let ajoutees = 0;
    while (ajoutees < nb && hauteurEmpilement(etat.plateau) < CONFIG.lignes - MARGE_HAUT) {
        const rangee = new Array(CONFIG.colonnes).fill(COULEUR_INTERFERENCE);
        rangee[trou] = 0;
        etat.plateau.splice(0, 1);
        etat.plateau.push(rangee);
        monterMatricesRouille();
        if (etat.pieceActuelle && !estPositionValide(etat.pieceActuelle)) etat.pieceActuelle.y--;
        ajoutees++;
    }
    return ajoutees;
}

function _entrerDansSection(type, suivi) {
    store.multGraviteMusique = _multiplicateur(type);
    store.surtensionActive = type === 'refrain';
    AudioMoteur.sectionMusique = type;

    let interferences = 0;
    if (type === 'montee') {
        _s.menace = _interferencesPrevues(suivi);
        if (_s.menace) _s.prochaine = _s.temps + ECART_INTERFERENCES_S;
        _s.trou = Math.floor(Math.random() * CONFIG.colonnes);
    } else if (type === 'refrain') {
        interferences = monterInterferences(_s.menace, _s.trou);
        _s.menace = 0;
    } else {
        _s.menace = 0;
    }
    emettre('musique:section', { section: type, menace: _s.menace, interferences });
}

/** Les lignes effacées pendant la montée annulent autant d'interférences. @param {number} nbLignes */
export function contrerInterferences(nbLignes) {
    if (_s.menace <= 0 || nbLignes <= 0) return 0;
    const contrees = Math.min(_s.menace, nbLignes);
    _s.menace -= contrees;
    emettre('musique:menace', { menace: _s.menace, contrees });
    return contrees;
}

/** @param {number} deltaTemps ms de jeu réel (la pause arrête l'horloge) */
export function tickSectionsMusique(deltaTemps) {
    const suivi = store.histoire.difficulte;
    if (!suivi?.actif || suivi.zen || suivi.victoireDeclenchee || store.histoire.boss.vaincu)
        return;

    if (_s.suivi !== suivi) {
        const biome = store.biomeActif ?? 'classique';
        _s.suivi = suivi;
        _s.plan = planSynthese(biome, obtenirConfigMusiqueBiome(biome)?.tempo ?? 120);
        _s.temps = 0;
        _s.prochaine = 0;
        _s.cle = '';
        _s.menace = 0;
    }
    _s.temps += deltaTemps / 1000;

    const morceau = AudioMoteur.obtenirPositionMorceau?.() ?? null;
    const courant = morceau
        ? sectionAuTemps(morceau.plan, morceau.secondes)
        : sectionAuTemps(_s.plan, _s.temps);
    const cle = `${morceau ? 'f' : 's'}${courant.cle}`;
    if (cle !== _s.cle) {
        _s.cle = cle;
        _entrerDansSection(courant.type, suivi);
    }
    emettre('musique:progression', { section: courant.type, progression: courant.progression });
}

/** Points doublés pendant la surtension. */
export function multiplicateurPointsMusique() {
    return store.surtensionActive ? 2 : 1;
}
