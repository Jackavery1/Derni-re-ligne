import { describe, expect, it } from 'vitest';
import {
    SEUIL_BOUCHE_OUVERTE,
    calculerVieDialogue,
    ouvertureParole,
} from '../js/rendu/animation-parole.js';

const base = { cote: 'gauche', aDeux: true, t: 1, effetsReduits: false };

describe('vie des portraits en dialogue', () => {
    it('la bouche s’ouvre et se ferme pendant une seconde de parole', () => {
        const mesures = Array.from({ length: 60 }, (_, i) => ouvertureParole(i / 60));
        expect(Math.min(...mesures)).toBeLessThan(SEUIL_BOUCHE_OUVERTE);
        expect(Math.max(...mesures)).toBeGreaterThan(0.5);
        expect(mesures.every((m) => m >= 0 && m <= 1)).toBe(true);
    });

    it('seul celui qui parle, et seulement tant que le texte s’écrit, bouge la bouche', () => {
        expect(calculerVieDialogue({ ...base, parle: true, texteEnCours: false }).parole).toBe(0);
        expect(calculerVieDialogue({ ...base, parle: false, texteEnCours: true }).parole).toBe(0);
        expect(
            calculerVieDialogue({ ...base, t: 1.05, parle: true, texteEnCours: true }).parole
        ).toBeGreaterThan(0);
    });

    it('les deux personnages se regardent', () => {
        const ecoute = { ...base, parle: false, texteEnCours: true };
        expect(calculerVieDialogue(ecoute).regardX).toBe(1);
        expect(calculerVieDialogue({ ...ecoute, cote: 'droite' }).regardX).toBe(-1);
        expect(calculerVieDialogue({ ...ecoute, aDeux: false }).regardX).toBe(0);
    });

    it('rien ne bouge quand les effets sont réduits', () => {
        const vie = calculerVieDialogue({
            ...base,
            parle: true,
            texteEnCours: true,
            effetsReduits: true,
        });
        expect(vie).toEqual({ parole: 0, regardX: 0 });
    });
});
