import { describe, it, expect, beforeEach } from 'vitest';
import {
    choisirPiste,
    urlsMusiqueFichier,
    chargerBufferMusique,
    viderCacheBuffersMusique,
} from '../js/audio/audio-fichiers-musique.js';

describe('audio fichiers musique (hybride Suno)', () => {
    beforeEach(() => {
        viderCacheBuffersMusique();
    });

    it('expose les URLs ogg et m4a par biome', () => {
        expect(urlsMusiqueFichier('narratif_cutscene')).toEqual([
            'assets/musique/narratif_cutscene.ogg',
            'assets/musique/narratif_cutscene.m4a',
        ]);
    });

    it('un gardien joue sa propre piste, sinon celle du biome', () => {
        const dispo = (ids) => (id) => ids.includes(id);
        expect(choisirPiste('lave', 'monde_boss_1', dispo(['lave', 'monde_boss_1']))).toBe(
            'monde_boss_1'
        );
        expect(choisirPiste('lave', 'monde_boss_1', dispo(['lave']))).toBe('lave');
        expect(choisirPiste('lave', 'monde_boss_1', dispo([]))).toBeNull();
    });

    it('les cutscenes gardent la piste narrative même pendant un monde', () => {
        const tout = () => true;
        expect(choisirPiste('narratif_cutscene', 'monde_boss_1', tout)).toBe('narratif_cutscene');
    });

    it('retourne null si aucun fichier disponible', async () => {
        const ctx = {
            decodeAudioData: async () => {
                throw new Error('ne devrait pas être appelé');
            },
        };
        globalThis.fetch = async () => ({ ok: false });
        const buffer = await chargerBufferMusique('narratif_cutscene', ctx);
        expect(buffer).toBeNull();
        const cache = await chargerBufferMusique('narratif_cutscene', ctx);
        expect(cache).toBeNull();
    });
});
