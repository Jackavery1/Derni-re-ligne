/** Jeu au doigt : chaque bouton doit agir et chaque geste aussi, sur téléphone comme sur tablette. */
import { test, expect } from '@playwright/test';
import { ETAT_DEBLOCAGE_META_RAPIDE } from './helpers.mjs';
import { preparerPageSansSw, attendreApplicationPrete } from './helpers-page.mjs';

/** Entièrement visible, à l'arrondi du navigateur près (0,9999999 sur un plateau mis à l'échelle). */
const VISIBLE = 0.999;

test.describe.configure({ mode: 'parallel' });

const APPAREILS = [
    { nom: 'téléphone', viewport: { width: 390, height: 664 }, cotes: false },
    { nom: 'petit téléphone', viewport: { width: 360, height: 560 }, cotes: false },
    { nom: 'téléphone couché', viewport: { width: 750, height: 342 }, cotes: true },
    { nom: 'grand téléphone couché', viewport: { width: 932, height: 430 }, cotes: true },
    { nom: 'tablette', viewport: { width: 820, height: 1106 }, cotes: false },
    { nom: 'tablette couchée', viewport: { width: 1180, height: 746 }, cotes: true },
];

/** Touche l'élément à son vrai emplacement : échoue si autre chose le recouvre. */
async function toucher(page, selecteur) {
    const cible = page.locator(selecteur);
    await cible.scrollIntoViewIfNeeded();
    await cible.tap();
}

const colonne = (page) => page.evaluate(() => window.__NEO_TEST__.obtenirColonnePieceActive());

/** Pose un doigt au centre du plateau, le déplace, puis le lève. */
async function glisser(page, dx, dy) {
    const cadre = await page.locator('#canvas-plateau').boundingBox();
    const x = cadre.x + cadre.width / 2;
    const y = cadre.y + cadre.height / 2;
    const doigt = await page.context().newCDPSession(page);
    const envoyer = (type, touchPoints) =>
        doigt.send('Input.dispatchTouchEvent', { type, touchPoints });
    await envoyer('touchStart', [{ x, y }]);
    for (let i = 1; i <= 10; i++) {
        await envoyer('touchMove', [{ x: x + (dx * i) / 10, y: y + (dy * i) / 10 }]);
    }
    await envoyer('touchEnd', []);
    await doigt.detach();
}

/** Glisse d'un nombre de cases : leur taille change d'un appareil à l'autre. */
async function glisserCases(page, cases) {
    const { width } = await page.locator('#canvas-plateau').boundingBox();
    await glisser(page, (cases * width) / 10, 0);
}

async function fermerTutoriel(page) {
    const fermer = page.locator('#btn-tutoriel-fermer');
    for (let i = 0; i < 6 && (await fermer.isVisible()); i++) await fermer.tap();
}

async function ouvrirMondeLibre(page) {
    await preparerPageSansSw(page, ETAT_DEBLOCAGE_META_RAPIDE);
    await page.addInitScript(() => {
        window.__NEO_SUPPRESS_MODE_INFOBULLE_AUTO__ = true;
    });
    await page.goto('/');
    await attendreApplicationPrete(page);
    await toucher(page, '#btn-jouer');
    await expect(page.locator('#ecran-selection')).toHaveClass(/actif/);
    if (!(await page.locator('#panneau-detail-corps').isVisible())) {
        await page.locator('#sel-biome-clavier').selectOption('ocean', { force: true });
    }
    await expect(page.locator('#panneau-detail-corps')).toBeVisible();
}

for (const { nom, viewport, cotes } of APPAREILS) {
    test.describe(nom, () => {
        test.use({ viewport, hasTouch: true, isMobile: true });

        test(`tactile (${nom}) : boutons et gestes déplacent la pièce`, async ({ page }) => {
            await ouvrirMondeLibre(page);
            await toucher(page, '#btn-panneau-detail-jouer');
            await expect(page.locator('body')).toHaveClass(/partie-active/, { timeout: 20000 });
            const suffixe = cotes ? '-p' : '';

            for (const action of ['gauche', 'droite', 'bas', 'rotation', 'rotation-ccw']) {
                await expect(page.locator(`#btn-${action}${suffixe}`)).toBeInViewport({
                    ratio: VISIBLE,
                });
            }

            const depart = await colonne(page);
            await toucher(page, `#btn-gauche${suffixe}`);
            expect(await colonne(page)).toBeLessThan(depart);

            await toucher(page, `#btn-droite${suffixe}`);
            await toucher(page, `#btn-droite${suffixe}`);
            expect(await colonne(page)).toBeGreaterThan(depart);

            const avantGlisse = await colonne(page);
            await glisserCases(page, -2.4);
            expect(await colonne(page)).toBe(avantGlisse - 2);

            const score = () =>
                page.evaluate(() => {
                    const texte = document.getElementById('affichage-score')?.textContent ?? '';
                    return Number(texte.replace(/\D/g, ''));
                });
            const scoreAvant = await score();
            await toucher(page, `#btn-chute${suffixe}`);
            await expect.poll(score).toBeGreaterThan(scoreAvant);
            const scoreMilieu = await score();
            await page.waitForTimeout(400);
            await glisser(page, 0, -90);
            await expect.poll(score).toBeGreaterThan(scoreMilieu);

            // Chromium ignore un toucher collé à la fin d'un geste lancé : on laisse retomber la main.
            await page.waitForTimeout(400);
            await toucher(page, '#btn-pause');
            await expect(page.locator('#ecran-pause')).toHaveClass(/actif/);
        });
    });
}

/** Colonne de la pièce d'un mode, lue directement dans l'état du jeu. */
const colonneCoop = (page, joueur) =>
    page.evaluate(async (j) => {
        const { coop } = await import('/js/logique/coop-logique.js');
        return coop[j].pieceActuelle.x;
    }, joueur);
const colonneArchi = (page) =>
    page.evaluate(async () => {
        const { archi } = await import('/js/logique/archi-logique.js');
        return archi.pieceActuelle.x;
    });

for (const { nom, viewport, cotes } of APPAREILS) {
    test.describe(`autres modes, ${nom}`, () => {
        test.use({ viewport, hasTouch: true, isMobile: true });

        test(`tactile (${nom}) : coop, les deux joueurs jouent au doigt`, async ({ page }) => {
            await ouvrirMondeLibre(page);
            await toucher(page, '#toggle-coop');
            await toucher(page, '#btn-panneau-detail-jouer');
            await expect(page.locator('body')).toHaveClass(/coop-active/, { timeout: 20000 });
            await fermerTutoriel(page);

            const avantJ1 = await colonneCoop(page, 'j1');
            await toucher(page, '#ccj1-droite');
            expect(await colonneCoop(page, 'j1')).toBe(avantJ1 + 1);
            const avantJ2 = await colonneCoop(page, 'j2');
            await toucher(page, '#ccj2-droite');
            expect(await colonneCoop(page, 'j2')).toBe(avantJ2 + 1);
            await expect(page.locator('#canvas-plateau')).toBeInViewport({ ratio: VISIBLE });
            for (const id of ['ccj1-gauche', 'ccj1-pass', 'ccj2-gauche', 'ccj2-pass']) {
                await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: VISIBLE });
            }
            await toucher(page, '#btn-pause-coop-mobile');
            await expect(page.locator('#ecran-pause-coop')).toHaveClass(/actif/);
        });

        test(`tactile (${nom}) : architecte au doigt`, async ({ page }) => {
            await preparerPageSansSw(page, ETAT_DEBLOCAGE_META_RAPIDE);
            await page.goto('/');
            await attendreApplicationPrete(page);
            await toucher(page, '#btn-architecte');
            await page.locator('.carte-niveau-archi').first().tap();
            await toucher(page, '#btn-panneau-detail-jouer');
            await expect(page.locator('body')).toHaveClass(/archi-active/, { timeout: 20000 });
            await fermerTutoriel(page);

            const avant = await colonneArchi(page);
            await toucher(page, `#btn-archi-gauche${cotes ? '-p' : ''}`);
            expect(await colonneArchi(page)).toBe(avant - 1);
            await glisserCases(page, 2.4);
            expect(await colonneArchi(page)).toBe(avant + 1);
            await toucher(page, `#btn-archi-chute${cotes ? '-p' : ''}`);
            await toucher(page, `#btn-archi-valider${cotes ? '-p' : ''}`);
            await expect(page.locator('#archi-pieces-used')).toHaveText('1');
            // Trois touchers en 200 ms : le navigateur y voit un seul geste et avale le clic.
            await page.waitForTimeout(400);
            await toucher(page, '#btn-pause-archi');
            await expect(page.locator('.ecran.actif')).toHaveCount(1);
            await expect(page.locator('#pause-niveau')).toHaveText('LE CARRÉ');
            await expect(page.locator('#pause-score')).toHaveText('300');
        });
    });
}

for (const { nom, viewport, cotes } of APPAREILS) {
    test.describe(`histoire, ${nom}`, () => {
        test.use({ viewport, hasTouch: true, isMobile: true });

        test(`tactile (${nom}) : nouvelle campagne jusqu'à la première pièce`, async ({ page }) => {
            test.setTimeout(60000);
            await preparerPageSansSw(page, {});
            await page.goto('/');
            await attendreApplicationPrete(page);
            await toucher(page, '#btn-nouvelle-partie');

            const etapes = [
                '#btn-confirm-nouvelle-partie',
                '#dialog-difficulte button:has-text("MOYEN")',
                '#btn-cutscene-passer',
                '#btn-tutoriel-fermer',
                '#btn-objectifs-commencer',
                '#btn-histoire-jouer-suivant',
            ];
            await expect(async () => {
                for (const etape of etapes) {
                    const bouton = page.locator(etape).first();
                    if (await bouton.isVisible()) await bouton.tap({ timeout: 1500 });
                }
                await expect(page.locator('body')).toHaveClass(/partie-active/, { timeout: 300 });
            }).toPass({ timeout: 45000 });

            const avant = await colonne(page);
            await toucher(page, `#btn-gauche${cotes ? '-p' : ''}`);
            expect(await colonne(page)).toBe(avant - 1);
        });
    });
}
