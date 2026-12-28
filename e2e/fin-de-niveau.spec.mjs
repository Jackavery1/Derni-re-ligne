import { test, expect } from '@playwright/test';
import { ETAT_HISTOIRE_BOSS_BRASIER, passerFluxLancementMonde } from './helpers.mjs';
import { attendreRenduCarteHistoire, ouvrirCarteHistoire } from './helpers-histoire.mjs';
import { lancerMondeDepuisCarte } from './helpers-narratif.mjs';

const ETAT = {
    ...ETAT_HISTOIRE_BOSS_BRASIER,
    mondesCompletes: ['monde_prologue', 'monde_lave'],
    mondesDejaMontres: ['monde_prologue', 'monde_lave', 'monde_rouille'],
};

for (const [nom, viewport] of Object.entries({
    téléphone: { width: 390, height: 844 },
    'téléphone couché': { width: 844, height: 390 },
    ordinateur: { width: 1366, height: 768 },
})) {
    test(`fin de niveau : objectif annoncé, musique et CONTINUER accessibles (${nom})`, async ({
        page,
    }) => {
        test.setTimeout(60000);
        await page.setViewportSize(viewport);
        await ouvrirCarteHistoire(page, ETAT);
        await attendreRenduCarteHistoire(page);
        await lancerMondeDepuisCarte(page, 'monde_rouille');
        await passerFluxLancementMonde(page);
        await page.evaluate(async () => {
            const { melodie } = await import('/js/audio/melodie.js');
            for (let i = 0; i < 24; i++) {
                melodie.notes.push({
                    frequence: 220 + i * 10,
                    timbre: 'sine',
                    couleur: '#00f5ff',
                    duree: 0.35,
                    ligne: 3,
                    timestamp: 0,
                });
            }
            const { store } = await import('/js/etat/store-jeu.js');
            const suivi = store.histoire.difficulte;
            suivi.etape = suivi.config.etapes.length - 1;
            suivi.lignesEffacees = suivi.lignesObjectif - 1;
            const { enregistrerProgression } =
                await import('/js/logique/gestionnaire-difficulte-progression.js');
            enregistrerProgression({ nbLignes: 1 });
        });
        await expect(page.locator('#intertitre-titre')).toHaveText('OBJECTIF ATTEINT !');
        const bilan = page.locator('#overlay-recap-monde');
        await expect(bilan).toBeVisible({ timeout: 10000 });
        await expect(page.locator('#recap-monde-nom')).toBeInViewport({ ratio: 1 });

        const ecouter = page.locator('#recap-melodie button').first();
        await expect(ecouter).toBeInViewport({ ratio: 1 });
        await ecouter.click();
        await expect(bilan).toBeVisible();

        const continuer = bilan.getByRole('button', { name: 'CONTINUER' });
        await expect(continuer).toBeInViewport({ ratio: 1 });
        await continuer.click();
        await expect(bilan).toBeHidden();
    });
}
