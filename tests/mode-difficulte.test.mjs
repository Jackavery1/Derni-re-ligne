import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
    MODES_DIFFICULTE,
    ORDRE_MODES_DIFFICULTE,
    MODE_DIFFICULTE_DEFAUT,
    modeDifficulte,
    definirModeDifficulte,
    lignesSelonMode,
    adapterBoss,
    adapterConfigMonde,
    delaiVerrouillageMs,
} from '../js/logique/mode-difficulte.js';
import { store } from '../js/etat/store-jeu.js';
import { CONFIG } from '../js/config/config-jeu.js';
import { activerModeHistoire, desactiverModeHistoire } from '../js/etat/mode-histoire.js';
import {
    demarrerSuiviMonde,
    arreterSuiviMonde,
    vitesseHistoireMs,
} from '../js/logique/gestionnaire-difficulte.js';
import { palierSelonMode } from '../js/logique/gestionnaire-difficulte-etat.js';
import { seuilCompletion } from '../js/histoire/histoire-mondes.js';
import { BOSS } from '../js/histoire/histoire-donnees-exports.js';
import { demarrerBoss, arreterBoss } from '../js/logique/boss-jeu.js';
import { DIFFICULTE_MONDES } from '../js/io/difficulte-mondes-chargement.js';
import { ghostEstDesactive } from '../js/histoire/mecaniques-histoire.js';

describe('modes de difficulté', () => {
    it('refuse un identifiant hérité des objets JavaScript', () => {
        expect(definirModeDifficulte('toString')).toBe(false);
    });

    beforeEach(() => {
        activerModeHistoire();
        definirModeDifficulte(MODE_DIFFICULTE_DEFAUT);
    });
    afterEach(() => {
        arreterSuiviMonde();
        arreterBoss();
        desactiverModeHistoire();
    });

    it('refuse un mode inconnu et garde le mode courant', () => {
        expect(definirModeDifficulte('cauchemar')).toBe(false);
        expect(modeDifficulte().id).toBe('moyen');
    });

    it('chaque mode est plus exigeant que le précédent', () => {
        const modes = ORDRE_MODES_DIFFICULTE.map((id) => MODES_DIFFICULTE[id]);
        for (let i = 1; i < modes.length; i++) {
            const [avant, apres] = [modes[i - 1], modes[i]];
            expect(apres.lignes).toBeGreaterThan(avant.lignes);
            expect(apres.palier).toBeGreaterThan(avant.palier);
            expect(apres.pvBoss).toBeGreaterThan(avant.pvBoss);
            expect(apres.intervalleBoss).toBeLessThan(avant.intervalleBoss);
            expect(apres.lockDelayMs).toBeLessThanOrEqual(avant.lockDelayMs);
            expect(apres.interferences).toBeGreaterThan(avant.interferences);
        }
    });

    it('la vitesse de départ augmente avec le mode pour tous les mondes non zen', () => {
        for (const [id, config] of Object.entries(DIFFICULTE_MONDES)) {
            if (config.zen) continue;
            const vitesses = ORDRE_MODES_DIFFICULTE.map((mode) => {
                definirModeDifficulte(mode);
                demarrerSuiviMonde(id);
                return vitesseHistoireMs();
            });
            for (let i = 1; i < vitesses.length; i++) {
                expect(vitesses[i], `${id} ${ORDRE_MODES_DIFFICULTE[i]}`).toBeLessThan(
                    vitesses[i - 1]
                );
            }
        }
    });

    it('un mode plus dur n’est jamais plus lent qu’un mode plus facile, même au plafond', () => {
        for (let palier = 1; palier <= 12; palier++) {
            const obtenus = ORDRE_MODES_DIFFICULTE.map((mode) => {
                definirModeDifficulte(mode);
                return palierSelonMode(palier);
            });
            expect(obtenus).toEqual([...obtenus].sort((a, b) => a - b));
        }
        definirModeDifficulte('dur');
        expect(palierSelonMode(12)).toBe(13);
    });

    it('chaque mode allonge les étapes, et le total du monde reste leur somme', () => {
        for (const mode of ORDRE_MODES_DIFFICULTE) {
            definirModeDifficulte(mode);
            demarrerSuiviMonde('monde_lave');
            const { config, lignesObjectif } = store.histoire.difficulte;
            expect(lignesObjectif).toBe(config.etapes[0].lignes);
            expect(config.objectifLignes).toBe(config.etapes.reduce((t, e) => t + e.lignes, 0));
            expect(Math.abs(config.objectifLignes - seuilCompletion('lave'))).toBeLessThan(2);
            expect(config.etapes[2].maree).toBeGreaterThanOrEqual(5);
        }
    });

    it('ne touche pas au monde zen', () => {
        definirModeDifficulte('hardcore');
        const zen = DIFFICULTE_MONDES.monde_paradoxe;
        expect(adapterConfigMonde(zen)).toBe(zen);
        demarrerSuiviMonde('monde_paradoxe');
        expect(store.histoire.difficulte.palierCourant).toBe(zen.profilVitesse[0].palier);
    });

    it('adapte les gardiens sans modifier leurs données', () => {
        const pvAvant = BOSS.distorsion.pvMax;
        definirModeDifficulte('dur');
        const boss = adapterBoss(BOSS.distorsion);
        expect(boss.pvMax).toBeGreaterThan(pvAvant);
        expect(boss.phases[0].pvSeuil).toBe(boss.pvMax);
        expect(boss.phases[1].pvSeuil).toBeGreaterThan(BOSS.distorsion.phases[1].pvSeuil);
        demarrerBoss('distorsion');
        expect(store.histoire.boss.pv).toBe(boss.pvMax);
        expect(BOSS.distorsion.pvMax).toBe(pvAvant);
    });

    it('adapte les défis en nombre de pièces à la longueur du monde', () => {
        definirModeDifficulte('dur');
        const config = adapterConfigMonde({
            objectifLignes: 11,
            etoile2: { type: 'pieces_max', valeur: 48 },
            etoile3: { type: 'combo', valeur: 4 },
        });
        expect(config.objectifLignes).toBe(lignesSelonMode(11));
        expect(config.etoile2.valeur).toBe(96);
        expect(config.etoile3.valeur).toBe(4);
    });

    it('le délai de pose ne change qu en campagne', () => {
        definirModeDifficulte('hardcore');
        expect(delaiVerrouillageMs()).toBe(MODES_DIFFICULTE.hardcore.lockDelayMs);
        desactiverModeHistoire();
        expect(delaiVerrouillageMs()).toBe(CONFIG.lockDelay);
    });

    it('le mode hardcore retire la pièce fantôme en campagne', () => {
        definirModeDifficulte('hardcore');
        expect(ghostEstDesactive()).toBe(true);
        desactiverModeHistoire();
        expect(ghostEstDesactive()).toBe(false);
    });
});
