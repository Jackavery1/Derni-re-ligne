/** Les mots propres à chaque monde doivent tenir dans leur case sur un petit téléphone. */
import { test, expect } from '@playwright/test';
import { ETAT_DEBLOCAGE_META_RAPIDE } from './helpers.mjs';
import { attendreApplicationPrete, preparerPageSansSw } from './helpers-page.mjs';

const MONDES =
    'lave ocean foret glace desert cyber fuochi cosmos rouille eclipse vide miroir trame';

/** Mots qui dépassent de plus d'un pixel de leur case. */
function listerDebordements([mots, cadre]) {
    return [...document.querySelectorAll(mots)]
        .filter((mot) => mot.checkVisibility())
        .filter((mot) => {
            const zone = document.createRange();
            zone.selectNodeContents(mot);
            const texte = zone.getBoundingClientRect();
            const boite = mot.closest(cadre).getBoundingClientRect();
            return texte.right > boite.right + 1 || texte.left < boite.left - 1;
        })
        .map((mot) => mot.textContent);
}

for (const locale of ['fr-FR', 'en-US']) {
    test.describe(`mots des mondes (${locale})`, () => {
        test.use({ locale, viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });

        test('ni la colonne des scores ni l’écran de fin ne coupent un mot', async ({ page }) => {
            test.setTimeout(120000);
            await preparerPageSansSw(page, ETAT_DEBLOCAGE_META_RAPIDE);
            for (const monde of MONDES.split(' ')) {
                await page.goto('/');
                await attendreApplicationPrete(page);
                await page.evaluate((id) => window.__NEO_TEST__.demarrerPartieLibre(id), monde);
                await expect(page.locator('#interface-jeu [data-label="score"]')).toBeVisible();
                expect(
                    await page.evaluate(listerDebordements, [
                        '#interface-jeu .section [data-label]',
                        '.section',
                    ]),
                    `${monde}, en jeu`
                ).toEqual([]);
                await page.evaluate(() =>
                    window.__NEO_TEST__.terminerPartie(false, { immediat: true })
                );
                await expect(page.locator('#ecran-game-over')).toHaveClass(/actif/);
                expect(
                    await page.evaluate(listerDebordements, ['.go-stat-label', '.go-stat']),
                    `${monde}, à la fin`
                ).toEqual([]);
            }
        });
    });
}
