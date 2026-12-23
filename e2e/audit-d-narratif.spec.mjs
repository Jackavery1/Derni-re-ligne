import { test, expect } from '@playwright/test';
import {
    ouvrirCarteHistoire,
    attendreCutsceneVictoireBoss,
    avancerCutsceneJusquaPivot,
    simulerVictoireBossHistoire,
    assertHumeurPortraitCutscene,
    parcourirVictoireBossJusquaPivot,
    lancerMondeDepuisCarte,
    ouvrirIntroHistoire,
    ETAT_ENTREE_COSMOS,
    ETAT_ENTREE_VIDE,
    ETAT_ENTREE_TRAME,
} from './helpers.mjs';
import { assertScenePngCutsceneChargee } from './helpers-narratif.mjs';
import { preparerEtatPremiereEntree } from './etats-histoire-entrees.mjs';
import { SCENES_ENTREE_CAMPAGNE } from './helpers-narratif-donnees.mjs';
import {
    ETAT_HISTOIRE_BOSS_BRASIER,
    ETAT_AVANT_BOSS_SENTINELLE,
    ETAT_AVANT_BOSS_ARCHIVISTE,
    ETAT_AVANT_BOSS_AVANTGARDE,
    ETAT_AVANT_FIN_VRAIE,
    ETAT_AVANT_FIN_NORMALE,
    ETAT_AVANT_FIN_SECRETE,
} from './etats-histoire.mjs';
import { ETAT_HISTOIRE_VIDE } from '../js/histoire/histoire-donnees-exports.js';
import { pivotReplique } from './helpers-narratif-donnees.mjs';
import { CUTSCENES_VICTOIRE_BOSS } from '../js/histoire-textes/cutscenes-boss-victoire.js';
import { CUTSCENES_ENTREE } from '../js/histoire-textes/cutscenes-entree.js';
import { INTRO_HISTOIRE } from '../js/histoire-textes/intro-interludes.js';

test('victoire Brasier — transition seuil_brasier → labo (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_HISTOIRE_BOSS_BRASIER);
    await simulerVictoireBossHistoire(page, 'monde_boss_1');
    await attendreCutsceneVictoireBoss(page);
    await parcourirVictoireBossJusquaPivot(page, 'brasier');
});

test('victoire Brasier — humeur ROBO neutre (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_HISTOIRE_BOSS_BRASIER);
    await simulerVictoireBossHistoire(page, 'monde_boss_1');
    await attendreCutsceneVictoireBoss(page);
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_VICTOIRE_BOSS.brasier, 'robo', 'neutre')
    );
    await assertHumeurPortraitCutscene(page, 'robo', 'neutre');
});

test('entree prologue — scene PNG labo chargee (audit D/C5)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_HISTOIRE_VIDE);
    await lancerMondeDepuisCarte(page, 'monde_prologue');
    await expect(page.locator('#ecran-histoire-cutscene')).toHaveClass(/actif/, {
        timeout: 10000,
    });
    await assertScenePngCutsceneChargee(page, 'labo');
});

test('entree prologue — humeur VERA douce (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_HISTOIRE_VIDE);
    await lancerMondeDepuisCarte(page, 'monde_prologue');
    await expect(page.locator('#ecran-histoire-cutscene')).toHaveClass(/actif/, {
        timeout: 10000,
    });
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_ENTREE.monde_prologue, 'vera', 'douce')
    );
    await assertHumeurPortraitCutscene(page, 'vera', 'douce');
});

test('entree prologue — humeur VERA glitch avant coupure (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_HISTOIRE_VIDE);
    await lancerMondeDepuisCarte(page, 'monde_prologue');
    await expect(page.locator('#ecran-histoire-cutscene')).toHaveClass(/actif/, {
        timeout: 10000,
    });
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_ENTREE.monde_prologue, 'vera', 'glitch')
    );
    await assertHumeurPortraitCutscene(page, 'vera', 'glitch');
});

test('victoire Brasier — humeur brasier vacillant (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_HISTOIRE_BOSS_BRASIER);
    await simulerVictoireBossHistoire(page, 'monde_boss_1');
    await attendreCutsceneVictoireBoss(page);
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_VICTOIRE_BOSS.brasier, 'brasier_voix', 'vacillant')
    );
    await assertHumeurPortraitCutscene(page, 'brasier_voix', 'vacillant');
});

test('victoire Sentinelle — transition seuil_sentinelle → labo (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_BOSS_SENTINELLE);
    await simulerVictoireBossHistoire(page, 'monde_boss_2');
    await attendreCutsceneVictoireBoss(page);
    await parcourirVictoireBossJusquaPivot(page, 'sentinelle');
});

test('victoire Sentinelle — humeur sentinelle vacillant (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_BOSS_SENTINELLE);
    await simulerVictoireBossHistoire(page, 'monde_boss_2');
    await attendreCutsceneVictoireBoss(page);
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_VICTOIRE_BOSS.sentinelle, 'sentinelle', 'vacillant')
    );
    await assertHumeurPortraitCutscene(page, 'sentinelle', 'vacillant');
});

test('victoire Archiviste — transition labo et paradoxe acceptable (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_BOSS_ARCHIVISTE);
    await simulerVictoireBossHistoire(page, 'monde_boss_3');
    await attendreCutsceneVictoireBoss(page);
    await parcourirVictoireBossJusquaPivot(page, 'archiviste');
});

test('victoire Archiviste — humeur archiviste vacillant (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_BOSS_ARCHIVISTE);
    await simulerVictoireBossHistoire(page, 'monde_boss_3');
    await attendreCutsceneVictoireBoss(page);
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_VICTOIRE_BOSS.archiviste, 'archiviste', 'vacillant')
    );
    await assertHumeurPortraitCutscene(page, 'archiviste', 'vacillant');
});

test('victoire Archiviste — humeur vacillant sur replique finale (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_BOSS_ARCHIVISTE);
    await simulerVictoireBossHistoire(page, 'monde_boss_3');
    await attendreCutsceneVictoireBoss(page);
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_VICTOIRE_BOSS.archiviste, 'archiviste', 'vacillant')
    );
    await assertHumeurPortraitCutscene(page, 'archiviste', 'vacillant');
});

test('victoire Avant-Garde — transition seuil_avantgarde (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_BOSS_AVANTGARDE);
    await simulerVictoireBossHistoire(page, 'monde_boss_4');
    await attendreCutsceneVictoireBoss(page);
    await parcourirVictoireBossJusquaPivot(page, 'avantgarde');
});

test('victoire Avant-Garde — humeur avantgarde calme (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_BOSS_AVANTGARDE);
    await simulerVictoireBossHistoire(page, 'monde_boss_4');
    await attendreCutsceneVictoireBoss(page);
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_VICTOIRE_BOSS.avantgarde, 'avantgarde', 'calme')
    );
    await assertHumeurPortraitCutscene(page, 'avantgarde', 'calme');
});

test('victoire Distorsion — cutscene finale fin lumineuse (audit D)', async ({ page }) => {
    test.setTimeout(120000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_FIN_VRAIE);
    await simulerVictoireBossHistoire(page, 'monde_finale');
    await attendreCutsceneVictoireBoss(page);
    await parcourirVictoireBossJusquaPivot(page, 'distorsion');
});

test('victoire Distorsion — humeur distorsion souffrante (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_FIN_NORMALE);
    await simulerVictoireBossHistoire(page, 'monde_finale');
    await attendreCutsceneVictoireBoss(page);
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_VICTOIRE_BOSS.distorsion_normal, 'distorsion', 'souffrante')
    );
    await assertHumeurPortraitCutscene(page, 'distorsion', 'souffrante');
});

test('victoire Distorsion fin vraie — humeur distorsion curieuse (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_FIN_VRAIE);
    await simulerVictoireBossHistoire(page, 'monde_finale');
    await attendreCutsceneVictoireBoss(page);
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_VICTOIRE_BOSS.distorsion_vrai, 'distorsion', 'curieuse')
    );
    await assertHumeurPortraitCutscene(page, 'distorsion', 'curieuse');
});

test('victoire Distorsion fin vraie — humeur distorsion apaisee (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_FIN_VRAIE);
    await simulerVictoireBossHistoire(page, 'monde_finale');
    await attendreCutsceneVictoireBoss(page);
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_VICTOIRE_BOSS.distorsion_vrai, 'distorsion', 'apaisee')
    );
    await assertHumeurPortraitCutscene(page, 'distorsion', 'apaisee');
});

test('victoire Distorsion fin secrète — humeur VERA douce (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_AVANT_FIN_SECRETE);
    await simulerVictoireBossHistoire(page, 'monde_finale');
    await attendreCutsceneVictoireBoss(page);
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_VICTOIRE_BOSS.distorsion_secret, 'vera', 'douce')
    );
    await assertHumeurPortraitCutscene(page, 'vera', 'douce');
});

test('intro Jour 2 554 — humeur VERA inquiete (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirIntroHistoire(page);
    await avancerCutsceneJusquaPivot(page, pivotReplique(INTRO_HISTOIRE, 'vera', 'inquiete'));
    await assertHumeurPortraitCutscene(page, 'vera', 'inquiete');
});

test('intro Jour 2 554 — humeur VERA determinee (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirIntroHistoire(page);
    await avancerCutsceneJusquaPivot(page, pivotReplique(INTRO_HISTOIRE, 'vera', 'determinee'));
    await assertHumeurPortraitCutscene(page, 'vera', 'determinee');
});

test('entree cosmos — humeur distorsion menacante (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_ENTREE_COSMOS);
    await lancerMondeDepuisCarte(page, 'monde_cosmos');
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_ENTREE.monde_cosmos, 'distorsion', 'menacante')
    );
    await assertHumeurPortraitCutscene(page, 'distorsion', 'menacante');
});

test('entree vide — scene vide_errance active (audit D3)', async ({ page }) => {
    test.setTimeout(90000);
    const etat = preparerEtatPremiereEntree('monde_vide');
    await ouvrirCarteHistoire(page, etat);
    await lancerMondeDepuisCarte(page, 'monde_vide');
    await assertScenePngCutsceneChargee(page, SCENES_ENTREE_CAMPAGNE.monde_vide);
});

test('entree vide — humeur distorsion menacante (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_ENTREE_VIDE);
    await lancerMondeDepuisCarte(page, 'monde_vide');
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_ENTREE.monde_vide, 'distorsion', 'menacante')
    );
    await assertHumeurPortraitCutscene(page, 'distorsion', 'menacante');
});

test('entree trame — humeur VERA inquiete (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    await ouvrirCarteHistoire(page, ETAT_ENTREE_TRAME);
    await lancerMondeDepuisCarte(page, 'monde_trame');
    await assertScenePngCutsceneChargee(page, 'trame_primordiale');
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_ENTREE.monde_trame, 'vera', 'inquiete')
    );
    await assertHumeurPortraitCutscene(page, 'vera', 'inquiete');
});

test('entree lave — humeur ROBO alerte + PNG lazy (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    const etat = preparerEtatPremiereEntree('monde_lave');
    await ouvrirCarteHistoire(page, etat);
    await lancerMondeDepuisCarte(page, 'monde_lave');
    await assertScenePngCutsceneChargee(page, 'seuil_brasier');
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_ENTREE.monde_lave, 'robo', 'alerte')
    );
    await assertHumeurPortraitCutscene(page, 'robo', 'alerte');
});

test('entree ocean — humeur ROBO neutre (audit D)', async ({ page }) => {
    test.setTimeout(45000);
    const etat = preparerEtatPremiereEntree('monde_ocean');
    await ouvrirCarteHistoire(page, etat);
    await lancerMondeDepuisCarte(page, 'monde_ocean');
    await expect(page.locator('#ecran-histoire-cutscene')).toHaveClass(/actif/, {
        timeout: 10000,
    });
    await avancerCutsceneJusquaPivot(
        page,
        pivotReplique(CUTSCENES_ENTREE.monde_ocean, 'robo', 'neutre')
    );
    await assertHumeurPortraitCutscene(page, 'robo', 'neutre');
});
