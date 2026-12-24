/** Helpers E2E — carte histoire, cutscenes et recap post-monde. */
import { expect } from '@playwright/test';
import { ETAT_HISTOIRE_BOSS_BRASIER } from './etats-histoire.mjs';
import {
    boutonEstVisible,
    preparerPremierLancement,
    preparerPageSansSw,
    attendreApplicationPrete,
    attendreNotificationsInitiales,
    choisirDifficulte,
} from './helpers-page.mjs';
import { attendreTypewriterInactif } from './helpers-narratif.mjs';
import { passerFluxLancementMonde } from './helpers-partie.mjs';

/** Lance l'intro Jour 2 554 depuis l'écran titre (première visite). */
export async function ouvrirIntroHistoire(page) {
    await preparerPremierLancement(page);
    await page.goto('/');
    await attendreApplicationPrete(page);
    await attendreNotificationsInitiales(page);
    await page.locator('#btn-nouvelle-partie').click();
    await choisirDifficulte(page);
    await expect(page.locator('#ecran-histoire-cutscene')).toHaveClass(/actif/, {
        timeout: 20000,
    });
}

/** @param {import('@playwright/test').Page} page */
export async function attendreRenduCarteHistoire(page) {
    await expect(page.locator('#canvas-histoire-map')).toBeVisible();
    await expect
        .poll(
            () =>
                page.evaluate(() => {
                    const canvas = document.getElementById('canvas-histoire-map');
                    if (!(canvas instanceof HTMLCanvasElement)) return false;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return false;
                    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    for (let i = 3; i < data.length; i += 4) {
                        if (data[i] > 0) return true;
                    }
                    return false;
                }),
            { timeout: 5000, intervals: [80, 150, 250] }
        )
        .toBe(true);
}

/** @param {import('@playwright/test').Page} page */
export async function fermerRecapPostMonde(page) {
    await expect(page.locator('#overlay-recap-monde')).toBeVisible({ timeout: 10000 });
    await page.evaluate(() => {
        document.getElementById('btn-recap-continuer')?.click();
    });
}

/** @param {import('@playwright/test').Page} page @param {object} [etatHistoire] */
export async function ouvrirCarteHistoire(page, etatHistoire = ETAT_HISTOIRE_BOSS_BRASIER) {
    await preparerPageSansSw(page, etatHistoire);
    await page.goto('/');
    await attendreApplicationPrete(page);
    await attendreNotificationsInitiales(page);
    const continuer = page.locator('#btn-continuer');
    if (await boutonEstVisible(page, '#btn-continuer')) {
        await continuer.click();
    } else {
        await page.locator('#btn-nouvelle-partie').click();
        await choisirDifficulte(page);
    }
    await expect(page.locator('#ecran-histoire-map')).toHaveClass(/actif/);
    await expect(page.locator('#histoire-prog-mondes')).toContainText(
        /\d+\/\d+\s+(MONDES|WORLDS)/i,
        {
            timeout: 15000,
        }
    );
}

/** @param {import('@playwright/test').Page} page */
export async function lancerMondeBossBrasier(page) {
    const { lancerMondeDepuisCarte } = await import('./helpers-narratif.mjs');
    await lancerMondeDepuisCarte(page, 'monde_boss_1');
    await passerFluxLancementMonde(page);
    await expect(page.locator('#section-boss')).toBeVisible();
    await expect(page.locator('#boss-nom-affiche')).not.toHaveText('BOSS');
}

/** @param {import('@playwright/test').Page} page */
export async function lancerMondeBossSentinelle(page) {
    const { lancerMondeDepuisCarte } = await import('./helpers-narratif.mjs');
    await lancerMondeDepuisCarte(page, 'monde_boss_2');
    await passerFluxLancementMonde(page);
    await expect(page.locator('#section-boss')).toBeVisible();
    await expect(page.locator('#boss-nom-affiche')).toContainText(/SENTINELLE/i);
}

/** @param {import('@playwright/test').Page} page */
export async function lancerMondeBossArchiviste(page) {
    const { lancerMondeDepuisCarte } = await import('./helpers-narratif.mjs');
    await lancerMondeDepuisCarte(page, 'monde_boss_3');
    await passerFluxLancementMonde(page);
    await expect(page.locator('#section-boss')).toBeVisible();
    await expect(page.locator('#boss-nom-affiche')).toContainText(/ARCHIVISTE/i);
}

/** @param {import('@playwright/test').Page} page */
export async function lancerMondeBossAvantGarde(page) {
    const { lancerMondeDepuisCarte } = await import('./helpers-narratif.mjs');
    await lancerMondeDepuisCarte(page, 'monde_boss_4');
    await passerFluxLancementMonde(page);
    await expect(page.locator('#section-boss')).toBeVisible();
    await expect(page.locator('#boss-nom-affiche')).toContainText(/AVANT-GARDE|AVANTGARDE/i);
}

/** @param {import('@playwright/test').Page} page */
export async function lancerMondeBossDistorsion(page) {
    const { lancerMondeDepuisCarte } = await import('./helpers-narratif.mjs');
    await lancerMondeDepuisCarte(page, 'monde_finale');
    await passerFluxLancementMonde(page);
    await expect(page.locator('#section-boss')).toBeVisible();
    await expect(page.locator('#boss-nom-affiche')).toContainText(/DISTORSION/i);
}

/** @param {import('@playwright/test').Page} page */
export async function passerCutsceneHistoire(page) {
    for (let i = 0; i < 40; i++) {
        const action = await page.evaluate(() => {
            if (document.getElementById('ecran-histoire-map')?.classList.contains('actif')) {
                return 'done';
            }
            const passer = document.getElementById('btn-cutscene-passer');
            if (passer?.offsetParent) {
                passer.click();
                return 'passer';
            }
            const suivant = document.getElementById('btn-cutscene-suivant');
            if (suivant?.offsetParent) {
                suivant.click();
                return 'suivant';
            }
            const tutoriel = document.getElementById('btn-tutoriel-fermer');
            if (tutoriel?.offsetParent) {
                tutoriel.click();
                return 'tutoriel';
            }
            return 'wait';
        });

        if (action === 'done') return;

        if (action === 'wait') {
            try {
                await attendreTypewriterInactif(page, 400);
            } catch {
                /* typewriter ou cutscene inactive */
            }
        }
    }

    await expect(page.locator('#ecran-histoire-map')).toHaveClass(/actif/, { timeout: 20000 });
}
