import { test, expect } from '@playwright/test';
import { ouvrirCarteHistoire } from './helpers.mjs';
import {
    CAS_FRAGMENTS_VERA,
    preparerEtatPremiereCompletionFragment,
} from './helpers-narratif-fragments.mjs';

const MONDES_TEMOINS = ['monde_prologue', 'monde_eclipse', 'monde_trame', 'monde_paradoxe'];

/** Lance le monde à sa dernière étape : c'est là que le signal arrive. */
async function jouerDerniereEtape(page, mondeId) {
    await page.evaluate(async (id) => {
        const { store, definirBiomeActif, etat } = await import('/js/etat/store-jeu.js');
        const { activerModeHistoire } = await import('/js/etat/mode-histoire.js');
        const { SEQUENCE_HISTOIRE } = await import('/js/histoire/histoire-donnees-exports.js');
        const { assurerRessourcesPartie } = await import('/js/io/prefetch-ressources-partie.js');
        const { demarrerSuiviMonde, enregistrerProgression } =
            await import('/js/logique/gestionnaire-difficulte.js');
        const { obtenirActions } = await import('/js/logique/actions-jeu.js');
        const { cacherEcrans } = await import('/js/ui/ecrans-ui.js');
        activerModeHistoire();
        store.histoire.mondeActuel = id;
        definirBiomeActif(SEQUENCE_HISTOIRE.find((m) => m.id === id).biomeId);
        await assurerRessourcesPartie();
        cacherEcrans();
        document.body.classList.add('histoire-active');
        demarrerSuiviMonde(id);
        obtenirActions().demarrerJeu();
        while (!etat.estEnCours) await new Promise((r) => setTimeout(r, 50));
        await new Promise((r) => setTimeout(r, 300));
        const suivi = store.histoire.difficulte;
        const derniere = (suivi.config.etapes?.length ?? 1) - 1;
        while (suivi.etape < derniere) enregistrerProgression({ nbLignes: 1, combo: 1 });
    }, mondeId);
}

for (const { mondeId, cleFragment, textes } of CAS_FRAGMENTS_VERA) {
    if (!MONDES_TEMOINS.includes(mondeId)) continue;

    test(`signal ${cleFragment} : il se lit en jouant, sans rien bloquer`, async ({ page }) => {
        test.setTimeout(60000);
        await ouvrirCarteHistoire(page, preparerEtatPremiereCompletionFragment(mondeId));
        await jouerDerniereEtape(page, mondeId);
        const bulle = page.locator('#notif-replique-texte');
        await expect(bulle).toHaveText(textes[0], { timeout: 10000 });
        await expect(bulle).toBeVisible();
        await expect(page.locator('#notif-replique-qui')).toHaveText(/VERA|\?\?\?/, {
            timeout: 10000,
        });
        await expect.poll(async () => textes[1].startsWith(await bulle.textContent())).toBe(true);
        await expect(page.locator('#ecran-histoire-cutscene')).not.toHaveClass(/actif/);
        // Le signal compte comme lu à sa dernière bulle, pas avant.
        await expect
            .poll(
                () =>
                    page.evaluate(
                        () =>
                            JSON.parse(localStorage.getItem('derniereLigne_histoire'))
                                .fragmentsVusIds
                    ),
                { timeout: 40000 }
            )
            .toContain(cleFragment);
    });
}

test('chaque monde sans gardien a son signal', () => {
    expect(CAS_FRAGMENTS_VERA).toHaveLength(15);
});
