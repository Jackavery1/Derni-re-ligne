import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import { ETAT_DEBLOCAGE_META_RAPIDE } from './helpers.mjs';
import {
    attendreApplicationPrete,
    preparerPageSansSw,
    preparerPremierLancement,
} from './helpers-page.mjs';
import { ouvrirIntroHistoire } from './helpers-histoire.mjs';

test.use({ locale: 'en-US' });

const anglais = JSON.parse(readFileSync('data/langues/en/interface.json', 'utf8'));
/** Textes français qui changent en anglais : aucun ne doit rester à l'écran. */
const francais = Object.keys(anglais).filter((cle) => anglais[cle] !== cle);

async function verifierAucunFrancais(page) {
    const restes = await page.evaluate((cles) => {
        const interdits = new Set(cles);
        const restes = new Set();
        const textes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (textes.nextNode()) {
            const texte = (textes.currentNode.textContent ?? '').replace(/\s+/g, ' ').trim();
            if (interdits.has(texte)) restes.add(texte);
        }
        return [...restes];
    }, francais);
    expect(restes).toEqual([]);
}

async function ouvrirTitre(page) {
    await preparerPageSansSw(page, ETAT_DEBLOCAGE_META_RAPIDE);
    await page.goto('/');
    await attendreApplicationPrete(page);
}

test.describe('Version anglaise', () => {
    test('le jeu suit la langue du navigateur, menus compris', async ({ page }) => {
        await ouvrirTitre(page);
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await expect(page.locator('#btn-codex')).toContainText('CODEX');
        await expect(page.locator('#btn-achievements')).toContainText('FEATS');
        await verifierAucunFrancais(page);

        await page.locator('#btn-options').click();
        await expect(page.locator('#ecran-options')).toContainText('EFFECTS VOLUME');
        await expect(page.locator('.options-lien-confidentialite')).toHaveAttribute(
            'href',
            'privacy.html'
        );
        await verifierAucunFrancais(page);
    });

    test('le bouton des options repasse en français, et le choix est gardé', async ({ page }) => {
        await ouvrirTitre(page);
        await page.locator('#btn-options').click();
        await page.locator('#btn-changer-langue').click();
        await attendreApplicationPrete(page);
        await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
        await expect(page.locator('#btn-achievements')).toContainText('SUCCÈS');
        await page.locator('#btn-options').click();
        await expect(page.locator('#btn-changer-langue')).toContainText('SWITCH TO ENGLISH');
    });

    test('une partie se joue en anglais, du plateau à la fin', async ({ page }) => {
        await ouvrirTitre(page);
        await page.evaluate(() => window.__NEO_TEST__?.demarrerPartieLibre?.('lave'));
        await expect(page.locator('#conteneur-principal')).toContainText('ERUPTIONS');
        await verifierAucunFrancais(page);
        await page.evaluate(() => window.__NEO_TEST__?.terminerPartie?.(true, { immediat: true }));
        await expect(page.locator('#ecran-game-over')).toContainText('PLAY AGAIN');
        await verifierAucunFrancais(page);
    });

    test("l'histoire se raconte en anglais", async ({ page }) => {
        await ouvrirIntroHistoire(page);
        await expect(page.locator('#ecran-histoire-cutscene')).toContainText(
            'In the beginning, it was just a game.',
            { timeout: 15000 }
        );
        await verifierAucunFrancais(page);
    });

    test('après une première visite, le jeu reste en anglais hors connexion', async ({
        page,
        context,
    }) => {
        test.setTimeout(120000);
        await preparerPremierLancement(page);
        await page.goto('/?pwa=1');
        await attendreApplicationPrete(page);
        await expect
            .poll(
                () =>
                    page.evaluate(async () => {
                        const noms = ['interface', 'codex', 'histoire'];
                        const trouves = await Promise.all(
                            noms.map((nom) => caches.match(`./data/langues/en/${nom}.json`))
                        );
                        return trouves.filter(Boolean).length;
                    }),
                { timeout: 90000 }
            )
            .toBe(3);
        await context.setOffline(true);
        await page.reload();
        await attendreApplicationPrete(page);
        await expect(page.locator('#btn-nouvelle-partie')).toContainText('NEW GAME');
    });
});
