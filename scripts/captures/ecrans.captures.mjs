/** Une capture par écran marquant, dans les deux formats du manifeste. */
import { test } from '@playwright/test';
import {
    ETAT_DEBLOCAGE_META_RAPIDE,
    ETAT_FIN_VRAIE_PRET,
    ETAT_HISTOIRE_BOSS_BRASIER,
} from '../../e2e/helpers.mjs';
import { attendreApplicationPrete, preparerPageSansSw } from '../../e2e/helpers-page.mjs';
import { lancerMondeBossBrasier, ouvrirCarteHistoire } from '../../e2e/helpers-histoire.mjs';

/** En anglais (`CAPTURES_LANGUE=en-US`), les images vont dans `store/` : le manifeste garde les françaises. */
const DOSSIER = process.env.CAPTURES_LANGUE ? 'store/captures-en' : 'assets/captures';

/** @param {import('@playwright/test').Page} page @param {string} nom */
async function capturer(page, nom) {
    const format = test.info().project.name;
    await page.screenshot({
        path: `${DOSSIER}/${nom}-${format}.jpg`,
        type: 'jpeg',
        quality: 86,
    });
}

/** Pose quelques pièces bien réparties pour montrer un plateau en cours de partie. */
async function empilerPieces(page) {
    for (const decalage of [-5, 5, -2, 2, 0, -5, 5, -3, 3]) {
        const touche = decalage < 0 ? 'ArrowLeft' : 'ArrowRight';
        for (let i = 0; i < Math.abs(decalage); i++) await page.keyboard.press(touche);
        await page.keyboard.press('Space');
        await page.waitForTimeout(250);
    }
    await page.waitForTimeout(700);
}

async function ouvrirTitre(page, etat) {
    await preparerPageSansSw(page, etat);
    await page.goto('/');
    await attendreApplicationPrete(page);
}

test('titre', async ({ page }) => {
    await ouvrirTitre(page, ETAT_DEBLOCAGE_META_RAPIDE);
    await page.waitForTimeout(3000);
    await capturer(page, 'titre');
});

test('mondes', async ({ page }) => {
    await ouvrirTitre(page, ETAT_DEBLOCAGE_META_RAPIDE);
    await page.locator('#btn-jouer').click();
    await page.waitForTimeout(2000);
    await capturer(page, 'mondes');
});

test('carte', async ({ page }) => {
    await ouvrirCarteHistoire(page, ETAT_FIN_VRAIE_PRET);
    await page.waitForTimeout(2500);
    await capturer(page, 'carte');
});

test('boss', async ({ page }) => {
    await ouvrirCarteHistoire(page, ETAT_HISTOIRE_BOSS_BRASIER);
    await lancerMondeBossBrasier(page);
    await empilerPieces(page);
    await capturer(page, 'boss');
});

test('partie', async ({ page }) => {
    await ouvrirTitre(page, ETAT_DEBLOCAGE_META_RAPIDE);
    await page.evaluate(() => window.__NEO_TEST__?.demarrerPartieLibre?.('foret'));
    await page.waitForTimeout(1500);
    await empilerPieces(page);
    await capturer(page, 'partie');
});
