import { describe, it, expect } from 'vitest';
import { creerBoucle, FONDU_S } from '../scripts/boucler-piste.mjs';
import { calerPlanSurBoucle, planDepuisEnergie } from '../js/audio/sections-musique-plan.js';

const HZ = 8000;

/** Un battement toutes les demi-secondes, puis un silence final comme dans un export Suno. */
function morceau(dureeS, silenceS) {
    const pcm = new Float32Array(dureeS * HZ);
    for (let i = 0; i < (dureeS - silenceS) * HZ; i++) {
        const t = i / HZ;
        pcm[i] = 0.5 * Math.exp(-(t % 0.5) * 8) * Math.sin(2 * Math.PI * 220 * t);
    }
    return pcm;
}

const niveau = (pcm, debutS, finS) => {
    const bout = pcm.subarray(Math.round(debutS * HZ), Math.round(finS * HZ));
    return Math.sqrt(bout.reduce((s, v) => s + v * v, 0) / bout.length);
};

describe('boucle d’un morceau', () => {
    const boucle = creerBoucle(morceau(60, 6), HZ, 1);

    it('coupe le silence de la fin', () => {
        expect(boucle.debut).toBe(FONDU_S);
        expect(boucle.fin).toBeLessThanOrEqual(54.5);
        expect(boucle.fin).toBeGreaterThan(20);
        expect(niveau(boucle.pcm, boucle.fin - 1, boucle.fin)).toBeGreaterThan(0.05);
    });

    it('reprend sur le temps, sans saut dans le son', () => {
        expect(boucle.score).toBeGreaterThan(0.9);
        const decalage = (boucle.fin - boucle.debut) % 0.5;
        expect(Math.min(decalage, 0.5 - decalage)).toBeLessThan(0.02);
        const avant = boucle.pcm[Math.round(boucle.fin * HZ) - 1];
        const apres = boucle.pcm[Math.round(boucle.debut * HZ)];
        expect(Math.abs(avant - apres)).toBeLessThan(0.2);
    });
});

describe('découpage d’un morceau bouclé', () => {
    it('laisse vingt secondes avant le premier refrain, même si le morceau démarre fort', () => {
        const energie = Array.from({ length: 120 }, (_, s) => (s < 60 ? 0.9 : 0.2));
        const refrain = planDepuisEnergie(energie).sections.find((s) => s.type === 'refrain');
        expect(refrain.debut).toBe(20);
    });

    it('fait tourner le plan sur la partie répétée seulement', () => {
        const plan = planDepuisEnergie(Array.from({ length: 100 }, (_, s) => (s % 40) / 40));
        const cale = calerPlanSurBoucle(plan, [4, 72.5]);
        expect([cale.debutBoucle, cale.duree]).toEqual([4, 72.5]);
        expect(cale.sections.at(-1).fin).toBe(72.5);
        expect(cale.sections.every((s) => s.debut < 72.5)).toBe(true);
        expect(calerPlanSurBoucle(plan, undefined)).toBe(plan);
    });
});
