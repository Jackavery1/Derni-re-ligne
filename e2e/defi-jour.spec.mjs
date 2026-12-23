/** Défi du jour : il impose son monde, il se gagne et il garde un record. */
import { test, expect } from '@playwright/test';
import { ETAT_DEBLOCAGE_META_RAPIDE } from './helpers.mjs';
import { preparerPageSansSw, attendreApplicationPrete } from './helpers-page.mjs';

async function ouvrirMondeLibre(page) {
    await preparerPageSansSw(page, ETAT_DEBLOCAGE_META_RAPIDE);
    await page.addInitScript(() => {
        window.__NEO_SUPPRESS_MODE_INFOBULLE_AUTO__ = true;
    });
    await page.goto('/');
    await attendreApplicationPrete(page);
    await page.locator('#btn-jouer').click();
    await page.locator('#sel-biome-clavier').selectOption('cosmos', { force: true });
    await expect(page.locator('#sel-barre-modes')).toBeVisible();
}

async function fermerInfobulle(page) {
    const infobulle = page.locator('#overlay-infobulle-contexte:not(.element-masque) button');
    if (await infobulle.first().isVisible()) await infobulle.first().click();
}

test('défi du jour — monde imposé, objectif affiché, victoire et record', async ({ page }) => {
    await ouvrirMondeLibre(page);
    await page.locator('#toggle-defi-jour').click();
    await expect(page.locator('#toggle-defi-jour')).toHaveClass(/actif/);
    await fermerInfobulle(page);

    const objectif = await page.locator('#defi-jour-desc').textContent();
    const nbLignes = Number(objectif.match(/effacez (\d+) lignes/)[1]);
    const monde = await page.locator('#panneau-detail-titre').textContent();
    expect(objectif).toContain(monde.trim());

    await page.locator('#btn-panneau-detail-jouer').click();
    const tutoriel = page.locator('#btn-tutoriel-fermer');
    for (let i = 0; i < 6 && (await tutoriel.isVisible()); i++) await tutoriel.click();
    await expect(page.locator('#affichage-restant')).toHaveText(`0 / ${nbLignes} LIGNES`);

    await page.evaluate(async (n) => {
        const { etat } = await import('/js/etat/store-jeu.js');
        const { emettre } = await import('/js/etat/bus-jeu.js');
        etat.lignes = n;
        etat.score = 1234;
        emettre('score:maj', {
            nbLignes: 1,
            result: { points: 100, combo: 1, tetris: false, levelUp: false },
        });
    }, nbLignes);
    await expect(page.locator('#ecran-game-over')).toHaveClass(/actif/);
    await expect(page.locator('#ecran-game-over .go-titre')).toHaveText('VICTOIRE !');
    const records = await page.evaluate(() => localStorage.getItem('derniereLigne_defiJour'));
    expect(Object.values(JSON.parse(records))).toEqual([1234]);
});

test('défi du jour — choisir un autre monde ou le Sprint l’éteint', async ({ page }) => {
    await ouvrirMondeLibre(page);
    const defi = page.locator('#toggle-defi-jour');
    await defi.click();
    await fermerInfobulle(page);
    const imposé = await page.locator('#sel-biome-clavier').inputValue();
    await page
        .locator('#sel-biome-clavier')
        .selectOption(imposé === 'cosmos' ? 'lave' : 'cosmos', { force: true });
    await expect(defi).not.toHaveClass(/actif/);
    await defi.click();
    await expect(defi).toHaveClass(/actif/);
    await page.locator('#toggle-sprint').click();
    await expect(defi).not.toHaveClass(/actif/);
});
