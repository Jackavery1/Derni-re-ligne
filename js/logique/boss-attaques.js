import { CONFIG } from '../config/config-jeu.js';
import { logger } from '../io/logger.js';

export const COULEUR_BRAISE = '#cc2200';
export const COULEUR_GLACE_B = '#aaeeff';
/** Rangées du bas prises par la glace. */
export const HAUTEUR_GLACE = 4;

/** @param {(string | number)[][]} plateau */
export function hauteurEmpilement(plateau) {
    for (let lig = 0; lig < CONFIG.lignes; lig++) {
        if (plateau[lig]?.some((cellule) => cellule !== 0)) {
            return CONFIG.lignes - lig;
        }
    }
    return 0;
}

/** @param {number[]} arr */
export function melangerTableau(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/** @param {number} nb */
function _colonnesAuHasard(nb) {
    return melangerTableau(Array.from({ length: CONFIG.colonnes }, (_, i) => i)).slice(0, nb);
}

function _sensAuHasard() {
    return Math.random() < 0.5 ? 1 : -1;
}

/**
 * @param {(string | number)[][]} plateau
 * @param {number} [breche] colonne laissée vide
 * @returns {boolean} true si la rangée a été ajoutée
 */
export function attaqueRangeeBraise(plateau, breche = _colonnesAuHasard(1)[0]) {
    if (hauteurEmpilement(plateau) >= CONFIG.lignes - 2) {
        return false;
    }
    const braise = new Array(CONFIG.colonnes).fill(COULEUR_BRAISE);
    braise[breche] = 0;
    plateau.splice(0, 1);
    plateau.push(braise);
    return true;
}

/**
 * @param {(string | number)[][]} plateau
 * @param {{ colonnesGelees: number[], timerDegelMs: number }} effets
 * @param {number} nb
 * @param {number} dureeMs
 * @param {number[]} [colonnesChoisies]
 * @returns {number[]}
 */
export function attaqueColonneGelee(
    plateau,
    effets,
    nb,
    dureeMs,
    colonnesChoisies = _colonnesAuHasard(nb)
) {
    effets.colonnesGelees = colonnesChoisies;
    effets.timerDegelMs = dureeMs;

    for (const col of colonnesChoisies) {
        for (let lig = CONFIG.lignes - HAUTEUR_GLACE; lig < CONFIG.lignes; lig++) {
            if (plateau[lig]?.[col] === 0) plateau[lig][col] = COULEUR_GLACE_B;
        }
    }
    return colonnesChoisies;
}

/**
 * @param {(string | number)[][]} plateau
 * @param {{ colonnesGelees: number[], timerDegelMs: number }} effets
 */
export function degelColonnes(plateau, effets) {
    for (const col of effets.colonnesGelees) {
        for (let lig = 0; lig < CONFIG.lignes; lig++) {
            if (plateau[lig]?.[col] === COULEUR_GLACE_B) {
                plateau[lig][col] = 0;
            }
        }
    }
    effets.colonnesGelees = [];
    effets.timerDegelMs = 0;
}

/**
 * @param {(string | number)[][]} plateau
 * @param {number[]} [paire]
 * @returns {[number, number] | null}
 */
export function attaquePermutationColonnes(plateau, paire = _colonnesAuHasard(2)) {
    if (CONFIG.colonnes < 2) return null;
    const [colA, colB] = paire;

    for (let lig = 0; lig < CONFIG.lignes; lig++) {
        const ligne = plateau[lig];
        if (!ligne) continue;
        const tmp = ligne[colA];
        ligne[colA] = ligne[colB];
        ligne[colB] = tmp;
    }
    return [colA, colB];
}

/**
 * @param {{ decalageDistorsion: number, timerDistorsion: number }} effets
 * @param {number} dureeMs
 * @param {number} [sens] -1 vers la gauche, 1 vers la droite
 */
export function attaqueDistorsionPlateau(effets, dureeMs, sens = _sensAuHasard()) {
    effets.decalageDistorsion = sens;
    effets.timerDistorsion = dureeMs;
}

/**
 * Choisit une attaque de boss en évitant la répétition immédiate du même type.
 * @param {string[]} disponibles
 * @param {string | null} [derniereType]
 * @returns {string | null}
 */
export function choisirAttaqueCombinaison(disponibles, derniereType = null) {
    if (!disponibles?.length) return null;
    const typesUniques = [...new Set(disponibles)];
    if (typesUniques.length === 1) return disponibles[0];
    const candidats = disponibles.filter((type) => type !== derniereType);
    const pool = candidats.length > 0 ? candidats : disponibles;
    return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * @typedef {object} ContexteAttaqueBoss
 * @property {(string | number)[][]} plateau
 * @property {Record<string, any>} effets
 * @property {Record<string, any> | null} bossActif
 * @property {Record<string, any> | null} [bossEtat]
 */

/**
 * Attaque choisie d'avance : le joueur voit où elle va tomber avant de la subir.
 * `cible` : brèche, colonnes ou sens, selon le type.
 * @typedef {{ type: string, dureeMs: number, cible: number[] }} AttaquePreparee
 */

/** @type {Record<string, (ctx: ContexteAttaqueBoss, dureeMs: number, cible: number[]) => unknown>} */
export const REGISTRE_ATTAQUES_BOSS = {
    rangee_braise: (ctx, _dureeMs, cible) => attaqueRangeeBraise(ctx.plateau, cible[0]),
    colonne_gelee: (ctx, dureeMs, cible) =>
        attaqueColonneGelee(
            ctx.plateau,
            /** @type {any} */ (ctx.effets),
            cible.length,
            dureeMs || ctx.bossActif?.dureeGelee || 8000,
            cible
        ),
    inverser_controles: (ctx, dureeMs) => {
        ctx.effets.bossControlesInverses = true;
        ctx.effets.timerControlesInverses = dureeMs || 6000;
    },
    faux_fantome: (ctx, dureeMs) => {
        ctx.effets.bossFauxFantome = true;
        ctx.effets.timerFauxFantome = dureeMs || 8000;
    },
    distorsion_plateau: (ctx, dureeMs, cible) =>
        attaqueDistorsionPlateau(/** @type {any} */ (ctx.effets), dureeMs || 6000, cible[0]),
    permutation_colonnes: (ctx, _dureeMs, cible) => attaquePermutationColonnes(ctx.plateau, cible),
};

/** @type {Record<string, (ctx: ContexteAttaqueBoss) => number[]>} */
const CIBLES = {
    rangee_braise: () => _colonnesAuHasard(1),
    colonne_gelee: (ctx) => _colonnesAuHasard(ctx.bossActif?.nbColonnesGelees ?? 2),
    distorsion_plateau: () => [_sensAuHasard()],
    permutation_colonnes: () => _colonnesAuHasard(2),
};

const POOLS_COMBINAISON = {
    combinaison: ['rangee_braise', 'colonne_gelee', 'inverser_controles'],
    combinaison_glace_glitch: ['colonne_gelee', 'inverser_controles', 'permutation_colonnes'],
};

/** @returns {{ type: string | null | undefined, dureeMs: number }} */
function _choisirAttaque(boss, phaseIndex, ctx) {
    const phase = boss.phases?.[phaseIndex];
    const type = phase?.attaqueType ?? boss.attaqueType;
    if (type === 'multi_phase') return { type: phase?.type, dureeMs: phase?.dureeMs ?? 0 };
    const pool = POOLS_COMBINAISON[/** @type {keyof typeof POOLS_COMBINAISON} */ (type)];
    if (!pool) return { type, dureeMs: phase?.dureeMs ?? 0 };
    const choix = choisirAttaqueCombinaison(
        boss.attaquesDisponibles ?? pool,
        ctx.bossEtat?.derniereAttaqueType ?? null
    );
    if (choix && ctx.bossEtat) ctx.bossEtat.derniereAttaqueType = choix;
    return { type: choix, dureeMs: 8000 };
}

/**
 * @param {any} boss
 * @param {number} phaseIndex
 * @param {ContexteAttaqueBoss} ctx
 * @returns {AttaquePreparee | null}
 */
export function preparerAttaqueBoss(boss, phaseIndex, ctx) {
    const { type, dureeMs } = _choisirAttaque(boss, phaseIndex, ctx);
    if (!type) return null;
    return { type, dureeMs, cible: CIBLES[type]?.(ctx) ?? [] };
}

/**
 * @param {AttaquePreparee} attaque
 * @param {ContexteAttaqueBoss} ctx
 * @returns {unknown}
 */
export function appliquerAttaqueBoss({ type, dureeMs, cible }, ctx) {
    const handler = REGISTRE_ATTAQUES_BOSS[type];
    if (!handler) {
        logger.warn("[boss] type d'attaque inconnu :", type);
        return null;
    }
    return handler(ctx, dureeMs, cible);
}

/**
 * @param {any} boss
 * @param {number} phaseIndex
 * @param {ContexteAttaqueBoss} ctx
 * @returns {{ type: string, dureeMs: number, resultat: unknown } | null}
 */
export function executerAttaqueBoss(boss, phaseIndex, ctx) {
    const attaque = preparerAttaqueBoss(boss, phaseIndex, ctx);
    return attaque && { ...attaque, resultat: appliquerAttaqueBoss(attaque, ctx) };
}
