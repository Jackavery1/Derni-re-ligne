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

/** Cases de la colonne coupées par leur bord, et bas de la colonne la plus longue. */
function mesurerColonnes(idInterface) {
    const cases = [...document.querySelectorAll(`#${idInterface} .panneau .section`)].filter((c) =>
        c.checkVisibility()
    );
    const boutons = [...document.querySelectorAll('.btn-tactile')]
        .filter((b) => b.checkVisibility())
        .map((b) => b.getBoundingClientRect().top);
    return {
        coupees: cases.filter((c) => c.scrollHeight > c.clientHeight + 1).map((c) => c.innerText),
        bas: Math.max(...cases.map((c) => c.getBoundingClientRect().bottom)),
        limite: innerWidth > innerHeight ? innerHeight : Math.min(...boutons),
    };
}

async function verifierColonnes(page, idInterface) {
    await expect(page.locator('body')).toHaveClass(/partie-active|archi-active/, {
        timeout: 20000,
    });
    await expect
        .poll(async () => {
            const { coupees, bas, limite } = await page.evaluate(mesurerColonnes, idInterface);
            return { coupees, tient: bas <= limite };
        })
        .toEqual({ coupees: [], tient: true });
}

for (const [nom, width, height, doigt] of [
    ['ordinateur', 1366, 768, false],
    ['petit téléphone', 360, 640, true],
    ['téléphone couché', 740, 360, true],
]) {
    test.describe(`colonnes (${nom})`, () => {
        test.use({ viewport: { width, height }, hasTouch: doigt, isMobile: doigt });
        test.beforeEach(async ({ page }) => {
            await preparerPageSansSw(page, ETAT_DEBLOCAGE_META_RAPIDE);
            await page.addInitScript(() => {
                window.__NEO_SUPPRESS_MODE_INFOBULLE_AUTO__ = true;
            });
            await page.goto('/');
            await attendreApplicationPrete(page);
        });

        test('la case de l’Oracle tient sous les autres', async ({ page }) => {
            await page.locator('#btn-jouer').click();
            await page.locator('#sel-biome-clavier').selectOption('ocean', { force: true });
            await page.locator('#toggle-oracle').click();
            await page.locator('#btn-panneau-detail-jouer').click();
            await expect(page.locator('#section-oracle-stats')).toBeVisible({ timeout: 20000 });
            await verifierColonnes(page, 'interface-jeu');
        });

        test('l’Architecte montre le niveau, le score et ses boutons en entier', async ({
            page,
        }) => {
            await page.locator('#btn-architecte').click();
            await page.locator('.carte-niveau-archi').first().click();
            await page.locator('#btn-panneau-detail-jouer').click();
            await expect(page.locator('#btn-reinit-archi')).toBeVisible({ timeout: 20000 });
            await verifierColonnes(page, 'interface-jeu-archi');
        });
    });
}
