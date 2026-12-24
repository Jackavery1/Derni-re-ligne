import { test, expect } from '@playwright/test';
import { ouvrirCarteHistoire } from './helpers.mjs';
import { ETAT_HISTOIRE_VIDE } from '../js/histoire/histoire-donnees-exports.js';

test.describe('carnet de VERA', () => {
    test('les pages trouvées et les signaux captés se relisent depuis la carte', async ({
        page,
    }) => {
        await ouvrirCarteHistoire(page, {
            ...ETAT_HISTOIRE_VIDE,
            mondesCompletes: ['monde_prologue', 'monde_lave'],
            journauxTrouves: ['journal_1', 'journal_2'],
            fragmentsVusIds: ['apres_lave'],
        });
        await page.locator('#btn-histoire-carnet').click();
        await expect(page.locator('#histoire-journal-numero')).toContainText('02');
        await expect(page.locator('#histoire-journal-position')).toHaveText('2 / 3');

        await page.locator('#btn-journal-avant').click();
        await expect(page.locator('#histoire-journal-texte')).toContainText('chaussettes en laine');
        await expect(page.locator('#btn-journal-avant')).toBeDisabled();

        await page.locator('#btn-journal-apres').click();
        await expect(page.locator('#histoire-journal-position')).toHaveText('2 / 3');
        await page.locator('#btn-journal-apres').click();
        await expect(page.locator('#histoire-journal-titre')).toHaveText('SIGNAUX CAPTÉS');
        await expect(page.locator('#btn-journal-apres')).toBeDisabled();

        await page.locator('#btn-journal-fermer').click();
        await expect(page.locator('#ecran-histoire-map')).toHaveClass(/actif/);
    });

    test('un carnet vide ne s’ouvre pas', async ({ page }) => {
        await ouvrirCarteHistoire(page, ETAT_HISTOIRE_VIDE);
        await expect(page.locator('#btn-histoire-carnet')).toBeDisabled();
    });
});
