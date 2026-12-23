/** Monde libre : la fiche d'un monde ne doit jamais rester sur la partie, et les modes doivent se choisir au doigt. */
import { test, expect } from '@playwright/test';
import { ETAT_DEBLOCAGE_META_RAPIDE } from './helpers.mjs';
import { preparerPageSansSw, attendreApplicationPrete } from './helpers-page.mjs';

const ECRANS = [
    { nom: 'ordinateur', viewport: { width: 1366, height: 768 }, hasTouch: false },
    { nom: 'téléphone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { nom: 'téléphone couché', viewport: { width: 844, height: 390 }, hasTouch: true },
];

for (const { nom, ...reglages } of ECRANS) {
    test.describe(nom, () => {
        test.use(reglages);

        test(`monde libre (${nom}) : choisir Sprint, jouer, la fiche disparaît`, async ({
            page,
        }) => {
            await preparerPageSansSw(page, ETAT_DEBLOCAGE_META_RAPIDE);
            await page.addInitScript(() => {
                window.__NEO_SUPPRESS_MODE_INFOBULLE_AUTO__ = true;
            });
            await page.goto('/');
            await attendreApplicationPrete(page);
            await page.locator('#btn-jouer').click();
            await expect(page.locator('#ecran-selection')).toHaveClass(/actif/);

            const fiche = page.locator('#panneau-detail-corps');
            if (reglages.hasTouch) {
                await expect(fiche).not.toBeVisible();
                await page.locator('#sel-biome-clavier').selectOption('ocean', { force: true });
            }
            await expect(fiche).toBeVisible();

            // Vrais clics : ils échouent si un autre élément recouvre le bouton.
            await page.locator('#toggle-sprint').click();
            await expect(page.locator('#sprint-toggle-label')).toHaveText('SPRINT');
            await page.locator('#btn-panneau-detail-jouer').click();
            await expect(page.locator('body')).toHaveClass(/partie-active/, { timeout: 20000 });
            await expect(fiche).not.toBeVisible();
        });
    });
}
