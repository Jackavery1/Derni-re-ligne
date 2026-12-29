import { describe, it, expect, beforeEach } from 'vitest';
import {
    exporterSauvegarde,
    fusionnerProgression,
    importerSauvegarde,
} from '../js/io/progression-sauvegarde.js';
import { chargerEtatHistoire, sauvegarderEtatHistoire } from '../js/io/progression.js';

const lire = (cle) => JSON.parse(localStorage.getItem(cle));

function campagne(...mondes) {
    return { ...chargerEtatHistoire(), mondesCompletes: mondes };
}

describe('sauvegarde complète', () => {
    beforeEach(() => localStorage.clear());

    it('passe d’un appareil à l’autre avec la campagne, le codex et les exploits', () => {
        sauvegarderEtatHistoire(campagne('monde_prologue', 'monde_lave'));
        localStorage.setItem('derniereLigne_codex', '["lave"]');
        localStorage.setItem('derniereLigne_statsGlobales', '{"lignesTotal":120}');
        localStorage.setItem('derniereLigne_record_lave', '900');
        const fichier = JSON.parse(JSON.stringify(exporterSauvegarde()));

        localStorage.clear();
        expect(importerSauvegarde(fichier)).toMatchObject({ ok: true, campagne: 'reprise' });
        expect(chargerEtatHistoire().mondesCompletes).toEqual(['monde_prologue', 'monde_lave']);
        expect(lire('derniereLigne_codex')).toEqual(['lave']);
        expect(lire('derniereLigne_statsGlobales').lignesTotal).toBe(120);
        expect(localStorage.getItem('derniereLigne_record_lave')).toBe('900');
    });

    it('n’écrase jamais une campagne plus avancée', () => {
        sauvegarderEtatHistoire(campagne('monde_prologue'));
        const fichier = exporterSauvegarde();
        sauvegarderEtatHistoire(campagne('monde_prologue', 'monde_lave'));
        expect(importerSauvegarde(fichier).campagne).toBe('conservee');
        expect(chargerEtatHistoire().mondesCompletes).toHaveLength(2);
    });

    it('réunit les listes et garde les meilleurs nombres', () => {
        const local = { a: 5, l: ['x'], jours: { lundi: 10 }, d: 'local' };
        const importe = { a: 3, l: ['x', 'y'], jours: { lundi: 4, mardi: 7 }, d: 'autre', n: 1 };
        expect(fusionnerProgression(local, importe)).toEqual({
            a: 5,
            l: ['x', 'y'],
            jours: { lundi: 10, mardi: 7 },
            d: 'local',
            n: 1,
        });
    });

    it('ignore les données abîmées et accepte un ancien fichier de records', () => {
        const donnees = {
            derniereLigne_histoire: '[1]',
            derniereLigne_codex: '{"a":1}',
            derniereLigne_record_lave: '50',
        };
        const fichier = { version: 1, app: 'derniere-ligne', donnees };
        expect(importerSauvegarde(fichier)).toMatchObject({ ok: true, campagne: 'absente' });
        expect(localStorage.getItem('derniereLigne_codex')).toBeNull();
        expect(localStorage.getItem('derniereLigne_record_lave')).toBe('50');
        expect(importerSauvegarde({ app: 'autre' }).ok).toBe(false);
    });
});
