import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BOUCLES_PISTES } from '../js/audio/pistes-disponibles.js';
import {
    choisirPiste,
    urlsMusiqueFichier,
    chargerBufferMusique,
    creerMethodesMusiqueFichier,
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

    it('ne garde que les deux derniers morceaux décodés en mémoire', async () => {
        const demandes = [];
        globalThis.fetch = async (url) => {
            demandes.push(url);
            return { ok: true, arrayBuffer: async () => url };
        };
        const ctx = { decodeAudioData: async (url) => ({ url }) };
        for (const id of ['a', 'b', 'a', 'c']) await chargerBufferMusique(id, ctx);
        expect(demandes).toHaveLength(3);
        await chargerBufferMusique('a', ctx);
        expect(demandes).toHaveLength(3);
        await chargerBufferMusique('b', ctx);
        expect(demandes).toHaveLength(4);
    });

    it('démarre en boucle même son coupé, et s’arrête en fondu', () => {
        const noeud = () => ({
            connect() {},
            gain: { setValueAtTime() {}, linearRampToValueAtTime() {} },
        });
        const source = { ...noeud(), start: vi.fn(), stop: vi.fn() };
        const ctx = { currentTime: 10, createBufferSource: () => source, createGain: noeud };
        const audio = {
            ...creerMethodesMusiqueFichier(),
            ctx,
            gainMusique: noeud(),
            musiqueActive: true,
            muet: true,
        };
        audio.demarrerLectureFichier({}, 'menu_titre');
        expect(source.start).toHaveBeenCalled();
        expect(source.loop).toBe(true);
        expect([source.loopStart, source.loopEnd]).toEqual(BOUCLES_PISTES.menu_titre);
        audio.arreterLectureFichier(500);
        expect(source.stop).toHaveBeenCalledWith(10.5);
        expect(audio.sourceFichierMusique).toBeNull();
    });
});
