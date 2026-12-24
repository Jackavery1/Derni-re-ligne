import { jouerEffetBossProcedural } from './audio-effets-boss-fallback.js';
import { jouerSfxJuiceScore } from './audio-effets-score.js';

/**
 * @typedef {object} RecetteEffet
 * @property {OscillatorType} onde
 * @property {number[]} [freqs] hauteurs fixes, en hertz
 * @property {number[]} [degres] hauteurs dans la gamme du monde, à la place de freqs
 * @property {number} [glisse] hauteur visée, en hertz
 * @property {number} [dureeGlisse]
 * @property {number} [ecart] temps entre deux notes, en secondes
 * @property {number} volume
 * @property {number} [attaque] sans attaque, la note part à plein volume
 * @property {number} fin extinction, en secondes
 * @property {boolean} [ensemble] toutes les notes s'éteignent en même temps
 * @property {number} [filtre] coupe-haut, en hertz
 */

/** @type {Record<string, RecetteEffet>} */
const EFFETS = {
    deplacement: { onde: 'sine', freqs: [440], volume: 0.06, fin: 0.04 },
    rotation: {
        onde: 'sine',
        freqs: [330],
        glisse: 550,
        dureeGlisse: 0.06,
        volume: 0.08,
        fin: 0.07,
    },
    verrou: { onde: 'sawtooth', freqs: [100], filtre: 300, volume: 0.18, fin: 0.09 },
    ligne_1: {
        onde: 'triangle',
        freqs: [261, 329, 392],
        ecart: 0.02,
        volume: 0.14,
        attaque: 0.02,
        fin: 0.3,
        ensemble: true,
    },
    ligne_2: {
        onde: 'triangle',
        freqs: [261, 329, 392, 523],
        ecart: 0.02,
        volume: 0.16,
        attaque: 0.02,
        fin: 0.4,
        ensemble: true,
    },
    ligne_3: {
        onde: 'triangle',
        freqs: [261, 329, 392, 523, 659],
        ecart: 0.025,
        volume: 0.18,
        attaque: 0.02,
        fin: 0.5,
        ensemble: true,
    },
    niveau: {
        onde: 'square',
        degres: [0, 5, 12],
        ecart: 0.1,
        volume: 0.2,
        attaque: 0.02,
        fin: 0.18,
    },
    accalmie: {
        onde: 'triangle',
        degres: [12, 5, 0],
        ecart: 0.12,
        volume: 0.16,
        attaque: 0.03,
        fin: 0.22,
    },
    game_over: {
        onde: 'sawtooth',
        degres: [7, 5, 3, 1, -1],
        ecart: 0.15,
        volume: 0.18,
        attaque: 0.02,
        fin: 0.28,
    },
    hold: { onde: 'sine', freqs: [800], glisse: 300, dureeGlisse: 0.1, volume: 0.1, fin: 0.12 },
    relique: {
        onde: 'sine',
        degres: [0, 7, 12],
        ecart: 0.12,
        volume: 0.15,
        attaque: 0.03,
        fin: 0.25,
    },
    menu_hover: { onde: 'sine', freqs: [880], volume: 0.06, fin: 0.03 },
    menu_select: { onde: 'sine', freqs: [880], volume: 0.06, fin: 0.03 },
    chute: { onde: 'sine', freqs: [160], volume: 0.08, fin: 0.06 },
};

const MARGE_ARRET = 0.02;

/**
 * @param {AudioContext} ctx @param {AudioNode} sortie @param {RecetteEffet} recette
 * @param {number} freq @param {number} debut @param {number} fin @param {number} volume
 */
function _jouerNote(ctx, sortie, recette, freq, debut, fin, volume) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = recette.onde;
    o.frequency.setValueAtTime(freq, debut);
    if (recette.glisse) {
        o.frequency.linearRampToValueAtTime(recette.glisse, debut + (recette.dureeGlisse ?? 0));
    }

    g.gain.setValueAtTime(recette.attaque ? 0 : volume, debut);
    if (recette.attaque) g.gain.linearRampToValueAtTime(volume, debut + recette.attaque);
    g.gain.linearRampToValueAtTime(0, fin);

    if (recette.filtre) {
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = recette.filtre;
        o.connect(f);
        f.connect(g);
    } else {
        o.connect(g);
    }
    g.connect(sortie);
    o.start(debut);
    o.stop(fin + MARGE_ARRET);
}

/** Quatre lignes : la dernière note tient plus longtemps que les autres. */
function _jouerQuadruple(ctx, sortie, volume, versFreq) {
    const recette = /** @type {RecetteEffet} */ ({ onde: 'triangle', volume: 0, attaque: 0.03 });
    [0, 4, 7, 12].forEach((degre, i) => {
        const debut = ctx.currentTime + i * 0.06;
        const fin = debut + (i === 3 ? 0.6 : 0.22);
        _jouerNote(ctx, sortie, recette, versFreq(degre), debut, fin, 0.22 * volume);
    });
}

export function creerMethodesEffets({ noteVersFreq, obtenirBiomeActif, obtenirMultEffets }) {
    const multEffets = () => obtenirMultEffets();
    return {
        son(type) {
            if (!this.ctx || !this.gainEffets || this.muet) return;
            if (this.ctx.state === 'suspended') this.ctx.resume();

            const { ctx, gainEffets: sortie, volumeEffets } = this;
            const t = ctx.currentTime;
            const mult = multEffets();

            if (this.jouerEffetBossSample?.(type, mult)) return;
            if (jouerEffetBossProcedural(ctx, sortie, type, t, volumeEffets, mult)) return;

            const biomeId = obtenirBiomeActif();
            const juice = [ctx, sortie, volumeEffets, mult, t, type, noteVersFreq, biomeId];
            if (jouerSfxJuiceScore(.../** @type {any} */ (juice))) return;

            const versFreq = (/** @type {number} */ degre) => noteVersFreq(degre, 0, biomeId);
            const volume = volumeEffets * mult;
            if (type === 'tetris') return _jouerQuadruple(ctx, sortie, volume, versFreq);

            const recette = EFFETS[type];
            if (!recette) return;
            const freqs = recette.freqs ?? (recette.degres ?? []).map(versFreq);
            freqs.forEach((freq, i) => {
                const debut = t + i * (recette.ecart ?? 0);
                const fin = (recette.ensemble ? t : debut) + recette.fin;
                _jouerNote(ctx, sortie, recette, freq, debut, fin, recette.volume * volume);
            });
        },
    };
}
