/** Lecture fichier assets/musique/{biomeId}.{ogg,m4a} avec fallback procédural. */

import { analyserMorceau, calerPlanSurBoucle } from './sections-musique-plan.js';
import { BOUCLES_PISTES, PISTES_DISPONIBLES } from './pistes-disponibles.js';

/** @type {Map<string, AudioBuffer | null>} */
const cacheBuffers = new Map();

/** Un morceau décodé pèse environ 60 Mo : en garder un par monde ferait fermer le jeu sur téléphone. */
const MORCEAUX_EN_MEMOIRE = 2;

/** @param {string} id @param {AudioBuffer} buffer */
function garderEnMemoire(id, buffer) {
    cacheBuffers.delete(id);
    cacheBuffers.set(id, buffer);
    const decodes = [...cacheBuffers].filter(([, b]) => b);
    for (const [ancien] of decodes.slice(0, -MORCEAUX_EN_MEMOIRE)) cacheBuffers.delete(ancien);
}

/** @type {Map<string, Promise<AudioBuffer | null>>} */
const chargementsEnCours = new Map();

/**
 * @param {string} biomeId
 * @returns {string[]}
 */
export function urlsMusiqueFichier(biomeId) {
    const base = `assets/musique/${biomeId}`;
    return [`${base}.ogg`, `${base}.m4a`];
}

/**
 * @param {string | null | undefined} id
 * @returns {boolean}
 */
export function pisteDisponible(id) {
    return Boolean(id) && PISTES_DISPONIBLES.includes(/** @type {string} */ (id));
}

/**
 * Choisit la piste à jouer : celle du monde (les gardiens ont la leur), sinon celle du biome.
 * @param {string} biomeId
 * @param {string | null} [mondeId]
 * @param {(id: string) => boolean} [estDisponible]
 * @returns {string | null}
 */
export function choisirPiste(biomeId, mondeId = null, estDisponible = pisteDisponible) {
    if (biomeId !== 'narratif_cutscene' && mondeId && estDisponible(mondeId)) return mondeId;
    return estDisponible(biomeId) ? biomeId : null;
}

/**
 * @param {string} biomeId
 * @param {AudioContext} ctx
 * @returns {Promise<AudioBuffer | null>}
 */
export async function chargerBufferMusique(biomeId, ctx) {
    const connu = cacheBuffers.get(biomeId);
    if (connu) garderEnMemoire(biomeId, connu);
    if (cacheBuffers.has(biomeId)) return connu ?? null;
    if (chargementsEnCours.has(biomeId)) return chargementsEnCours.get(biomeId);

    const promesse = (async () => {
        for (const url of urlsMusiqueFichier(biomeId)) {
            try {
                const reponse = await fetch(url);
                if (!reponse.ok) continue;
                const brut = await reponse.arrayBuffer();
                const buffer = await ctx.decodeAudioData(brut);
                garderEnMemoire(biomeId, buffer);
                return buffer;
            } catch {
                /* essayer le format suivant */
            }
        }
        cacheBuffers.set(biomeId, null);
        return null;
    })();

    chargementsEnCours.set(biomeId, promesse);
    try {
        return await promesse;
    } finally {
        chargementsEnCours.delete(biomeId);
    }
}

/** @type {WeakMap<AudioBuffer, ReturnType<typeof analyserMorceau>>} */
const plansMorceaux = new WeakMap();

/** @param {AudioBuffer} buffer @param {number[] | undefined} boucle */
function obtenirPlanMorceau(buffer, boucle) {
    if (typeof buffer?.getChannelData !== 'function') return null;
    let plan = plansMorceaux.get(buffer);
    if (!plan) {
        plan = calerPlanSurBoucle(analyserMorceau(buffer), boucle);
        plansMorceaux.set(buffer, plan);
    }
    return plan;
}

export function viderCacheBuffersMusique() {
    cacheBuffers.clear();
    chargementsEnCours.clear();
}

export function creerMethodesMusiqueFichier() {
    return {
        /** @type {AudioBufferSourceNode | null} */
        sourceFichierMusique: null,
        /** @type {ReturnType<typeof analyserMorceau> | null} */
        planMorceau: null,
        debutMorceau: 0,
        /** @type {string | null} Monde de campagne en cours, pour les pistes qui lui sont propres. */
        mondeMusique: null,

        /** @type {GainNode | null} */
        gainFichierMusique: null,

        /** @param {number} [fonduMs] */
        arreterLectureFichier(fonduMs = 0) {
            const source = this.sourceFichierMusique;
            if (!source) return;
            const t = this.ctx?.currentTime ?? 0;
            try {
                if (fonduMs > 0 && this.gainFichierMusique) {
                    this.gainFichierMusique.gain.setValueAtTime(1, t);
                    this.gainFichierMusique.gain.linearRampToValueAtTime(0, t + fonduMs / 1000);
                    source.stop(t + fonduMs / 1000);
                } else source.stop();
            } catch {
                /* déjà arrêté */
            }
            this.sourceFichierMusique = null;
            this.gainFichierMusique = null;
            this.planMorceau = null;
        },

        /** Où en est le morceau joué, et comment il est découpé (null si synthé ou muet). */
        obtenirPositionMorceau() {
            if (!this.sourceFichierMusique || !this.planMorceau || !this.ctx) return null;
            const ecoule = this.ctx.currentTime - this.debutMorceau;
            return { plan: this.planMorceau, secondes: Math.max(0, ecoule) };
        },

        /**
         * Son coupé : le morceau démarre quand même, en silence, pour être là quand le son revient.
         * @param {AudioBuffer} buffer
         * @param {string} [piste]
         */
        demarrerLectureFichier(buffer, piste = '') {
            if (!this.ctx || !this.gainMusique) return;
            this.arreterLectureFichier();
            const boucle = BOUCLES_PISTES[piste];
            const source = this.ctx.createBufferSource();
            source.buffer = buffer;
            source.loop = true;
            if (boucle) [source.loopStart, source.loopEnd] = boucle;
            // Un volume par morceau : le fondu de l'ancien ne touche pas au nouveau.
            const gain = this.ctx.createGain();
            source.connect(gain);
            gain.connect(this.gainMusique);
            source.start(0);
            this.sourceFichierMusique = source;
            this.gainFichierMusique = gain;
            this.debutMorceau = this.ctx.currentTime;
            this.planMorceau = obtenirPlanMorceau(buffer, boucle);
        },

        /**
         * @param {string} biomeId
         * @returns {Promise<boolean>}
         */
        async tenterMusiqueFichier(biomeId) {
            if (!this.ctx) return false;
            const piste = choisirPiste(biomeId, this.mondeMusique);
            if (!piste) return false;
            const buffer = await chargerBufferMusique(piste, this.ctx);
            if (!buffer || this.biomeMusique !== biomeId || !this.musiqueActive) return false;
            clearInterval(this.intervalMusique);
            this.intervalMusique = null;
            this.demarrerLectureFichier(buffer, piste);
            return true;
        },
    };
}
