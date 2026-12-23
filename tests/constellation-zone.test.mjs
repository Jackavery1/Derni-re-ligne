import { describe, it, expect } from 'vitest';
import {
    LARGEUR_PANNEAU_SEL_DESKTOP,
    calculerZoneConstellation,
    disposerConstellation,
    ficheEnBas,
    mettreEnPageNom,
} from '../js/logique/constellation-zone.js';

const NOMBRE_MONDES = 15;

describe('constellation : zone libre', () => {
    const ecran = { largeur: 1366, hauteur: 768, haut: 80, bas: 90, panneauOuvert: false };

    it('laisse la place à la fiche sur grand écran', () => {
        const fermee = calculerZoneConstellation(ecran);
        const ouverte = calculerZoneConstellation({ ...ecran, panneauOuvert: true });
        expect(fermee.largeur - ouverte.largeur).toBe(LARGEUR_PANNEAU_SEL_DESKTOP);
    });

    it('garde toute la largeur sur téléphone, où la fiche s’ouvre par le bas', () => {
        const tel = { ...ecran, largeur: 390, hauteur: 844 };
        expect(ficheEnBas(390, 844)).toBe(true);
        expect(calculerZoneConstellation({ ...tel, panneauOuvert: true })).toEqual(
            calculerZoneConstellation(tel)
        );
    });
});

describe('constellation : disposition des mondes', () => {
    const ecrans = [
        ['petit téléphone', 320, 568, false],
        ['téléphone', 390, 844, false],
        ['téléphone couché', 844, 390, false],
        ['téléphone couché, fiche ouverte', 844, 390, true],
        ['tablette', 820, 1180, true],
        ['ordinateur', 1366, 768, true],
        ['grand écran', 1920, 1080, false],
    ];

    it.each(ecrans)('%s : aucun monde caché ni hors écran', (_nom, largeur, hauteur, ouvert) => {
        const zone = calculerZoneConstellation({
            largeur,
            hauteur,
            haut: largeur <= 768 ? 150 : 80,
            bas: 80,
            panneauOuvert: ouvert,
        });
        const { rayon, positions } = disposerConstellation(NOMBRE_MONDES, zone);
        expect(positions).toHaveLength(NOMBRE_MONDES);
        expect(rayon).toBeGreaterThanOrEqual(14);
        for (const [i, a] of positions.entries()) {
            expect(a.x - rayon).toBeGreaterThanOrEqual(zone.x);
            expect(a.x + rayon).toBeLessThanOrEqual(zone.x + zone.largeur);
            expect(a.y - rayon).toBeGreaterThanOrEqual(zone.y - 1);
            expect(a.y + rayon).toBeLessThanOrEqual(zone.y + zone.hauteur);
            for (const b of positions.slice(i + 1)) {
                expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(rayon * 2);
            }
        }
    });
});

describe('constellation : noms des mondes', () => {
    const mesurer = (texte) => texte.length * 9;

    it('garde un nom court sur une ligne', () => {
        expect(mettreEnPageNom('LE VIDE', 80, mesurer)).toEqual({
            lignes: ['LE VIDE'],
            taille: 12,
        });
    });

    it('coupe un nom long au meilleur endroit', () => {
        const { lignes, taille } = mettreEnPageNom('LA TRAME PRIMORDIALE', 100, mesurer);
        expect(lignes).toEqual(['LA TRAME', 'PRIMORDIALE']);
        expect(taille).toBe(12);
    });

    it('rétrécit un mot plus long que sa case', () => {
        expect(mettreEnPageNom('PRIMORDIALE', 66, mesurer).taille).toBe(8);
    });

    it.each([
        [360, 640],
        [390, 844],
        [844, 390],
    ])('en %s × %s, les noms ne se touchent pas et restent à l’écran', (largeur, hauteur) => {
        const zone = calculerZoneConstellation({
            largeur,
            hauteur,
            haut: 80,
            bas: 80,
            panneauOuvert: false,
        });
        const { largeurNom, nomsVisibles, positions } = disposerConstellation(NOMBRE_MONDES, zone);
        for (let i = 1; i < positions.length; i++) {
            const [a, b] = [positions[i - 1], positions[i]];
            if (!nomsVisibles || b.x < a.x) continue;
            expect(b.x - a.x).toBeGreaterThanOrEqual(largeurNom);
        }
        for (const { x } of positions) expect(x - largeurNom / 2).toBeGreaterThanOrEqual(0);
    });
});
