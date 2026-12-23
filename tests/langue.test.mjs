import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'fs';
import { DICTIONNAIRES, releverTextes } from '../scripts/langue-textes.mjs';

const lireDictionnaire = (nom) => JSON.parse(readFileSync(`data/langues/en/${nom}.json`, 'utf8'));
const reperes = (texte) => new Set(texte.match(/\{\d\}/g));

describe('dictionnaires anglais', () => {
    const attendus = releverTextes();

    it.each(Object.keys(DICTIONNAIRES))('%s : chaque texte français a sa traduction', (nom) => {
        const cles = Object.keys(lireDictionnaire(nom)).sort();
        expect(cles).toEqual([...attendus[nom]].sort());
    });

    it.each(Object.keys(DICTIONNAIRES))('%s : aucune valeur inventée ni vide', (nom) => {
        const fautives = Object.entries(lireDictionnaire(nom)).filter(
            ([fr, en]) => !en.trim() || [...reperes(en)].some((repere) => !reperes(fr).has(repere))
        );
        expect(fautives).toEqual([]);
    });
});

describe('choix de la langue', () => {
    /** @param {string[]} langues @param {string | null} choix */
    async function chargerLangue(langues, choix = null) {
        vi.resetModules();
        vi.stubGlobal('navigator', { languages: langues });
        vi.stubGlobal('document', { documentElement: {} });
        vi.stubGlobal('fetch', (url) =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(JSON.parse(readFileSync(url, 'utf8'))),
            })
        );
        if (choix) localStorage.setItem('derniereLigne_langue', choix);
        return import('../js/i18n/langue.js');
    }

    afterEach(() => {
        localStorage.removeItem('derniereLigne_langue');
        vi.unstubAllGlobals();
        vi.resetModules();
    });

    it('suit le navigateur, et garde le français dès qu’il y figure', async () => {
        expect((await chargerLangue(['fr-FR'])).langue).toBe('fr');
        expect((await chargerLangue(['en-US', 'fr'])).langue).toBe('fr');
        expect((await chargerLangue([])).langue).toBe('fr');
        expect((await chargerLangue(['de-DE', 'en'])).langue).toBe('en');
    });

    it('le choix du joueur passe avant le navigateur', async () => {
        expect((await chargerLangue(['fr-FR'], 'en')).langue).toBe('en');
        expect((await chargerLangue(['en-US'], 'fr')).langue).toBe('fr');
    });

    it('traduit, place les valeurs et laisse un texte inconnu en français', async () => {
        const { t } = await chargerLangue(['en-US']);
        expect(t('{0} / {1} LIGNES', 3, 8)).toBe('3 / 8 LINES');
        expect(t('Texte sans traduction')).toBe('Texte sans traduction');
    });

    it('traduit les données sans toucher aux identifiants', async () => {
        const { traduireDonnees } = await chargerLangue(['en-US']);
        expect(traduireDonnees({ id: 'mondes', noms: ["L'ÉCLIPSE"], n: 2 })).toEqual({
            id: 'mondes',
            noms: ['THE ECLIPSE'],
            n: 2,
        });
    });
});
