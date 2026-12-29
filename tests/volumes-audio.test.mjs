import { describe, it, expect, afterEach } from 'vitest';
import { AudioMoteur } from '../js/audio/audio.js';

describe('volume de la musique', () => {
    afterEach(() => {
        Object.assign(AudioMoteur, {
            volumeMusique: 1,
            niveauSynthese: 1,
            muet: false,
            _enPauseMusique: false,
        });
    });

    it('la pause baisse la musique sans dépasser le réglage du joueur', () => {
        const normal = AudioMoteur.volumeMusiqueReel();
        AudioMoteur._enPauseMusique = true;
        expect(AudioMoteur.volumeMusiqueReel()).toBeLessThan(normal);
        AudioMoteur.volumeMusique = 0;
        expect(AudioMoteur.volumeMusiqueReel()).toBe(0);
    });

    it('le son coupé l’emporte sur tout', () => {
        AudioMoteur.muet = true;
        expect(AudioMoteur.volumeMusiqueReel()).toBe(0);
    });

    it('le bruit d’une pièce ne reçoit le volume choisi qu’une seule fois', () => {
        const volumes = [];
        const param = () => ({
            setValueAtTime: (v) => volumes.push(v),
            linearRampToValueAtTime: () => {},
        });
        const noeud = () => ({ connect: () => {}, start: () => {}, stop: () => {} });
        const ctx = {
            currentTime: 0,
            createOscillator: () => ({ ...noeud(), frequency: param() }),
            createGain: () => ({ ...noeud(), gain: param() }),
        };
        const moteur = Object.assign(Object.create(AudioMoteur), { ctx, gainEffets: {} });
        moteur.volumeEffets = 0.5;
        moteur.son('deplacement');
        expect(volumes).toContain(0.06);
        expect(volumes).not.toContain(0.03);
    });
});
