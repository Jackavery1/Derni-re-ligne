import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
    STRUCTURES_MONDES,
    planSynthese,
    sectionAuTemps,
    planDepuisEnergie,
    energieParSeconde,
} from '../js/audio/sections-musique-plan.js';
import {
    tickSectionsMusique,
    contrerInterferences,
    monterInterferences,
    multiplicateurPointsMusique,
    COULEUR_INTERFERENCE,
} from '../js/logique/sections-musique.js';
import { store, etat, definirBiomeActif } from '../js/etat/store-jeu.js';
import { creerPlateau, estPositionValide } from '../js/logique/piece-jeu.js';
import { activerModeHistoire, desactiverModeHistoire } from '../js/etat/mode-histoire.js';
import { definirModeDifficulte, MODES_DIFFICULTE } from '../js/logique/mode-difficulte.js';
import {
    demarrerSuiviMonde,
    arreterSuiviMonde,
    vitesseHistoireMs,
} from '../js/logique/gestionnaire-difficulte.js';
import { ecouter, reinitialiserBusJeu } from '../js/etat/bus-jeu.js';
import { arreterBoss } from '../js/logique/boss-jeu.js';

const rempli = (n, v) => new Array(n).fill(v);

/** Avance le jeu jusqu'à la prochaine section du type voulu. */
function avancerJusqua(type) {
    let vue = null;
    const stop = ecouter('musique:section', ({ section }) => (vue = section));
    for (let i = 0; i < 4000 && vue !== type; i++) tickSectionsMusique(100);
    stop();
    expect(vue).toBe(type);
}

describe('plan des sections musicales', () => {
    it('chaque refrain est toujours annoncé par une montée', () => {
        for (const [biome, structure] of Object.entries(STRUCTURES_MONDES)) {
            structure.forEach(([type], i) => {
                if (type === 'refrain') expect(structure[i - 1]?.[0], biome).toBe('montee');
            });
        }
    });

    it("rejoue la boucle sans repasser par l'intro", () => {
        const plan = planSynthese('lave', 120);
        expect(sectionAuTemps(plan, 0).type).toBe('intro');
        const apres = sectionAuTemps(plan, plan.duree + 0.1);
        expect(apres.type).toBe('couplet');
        expect(apres.cle).not.toBe(sectionAuTemps(plan, plan.debutBoucle + 0.1).cle);
    });

    it('détecte refrain, montée et pont dans un morceau', () => {
        const energie = [
            ...rempli(30, 0.3),
            ...rempli(20, 0.8),
            ...rempli(15, 0.05),
            ...rempli(25, 0.3),
            ...rempli(20, 0.8),
        ];
        const { sections, duree } = planDepuisEnergie(energie);
        const types = sections.map((s) => s.type);
        expect(types.filter((t) => t === 'refrain')).toHaveLength(2);
        expect(types).toContain('pont');
        sections.forEach((s, i) => {
            if (s.type === 'refrain') expect(sections[i - 1].type).toBe('montee');
            expect(s.debut).toBe(i ? sections[i - 1].fin : 0);
        });
        expect(sections.at(-1).fin).toBe(duree);
    });

    it('donne une alternance régulière à un morceau sans relief', () => {
        const types = planDepuisEnergie(rempli(120, 0.4)).sections.map((s) => s.type);
        expect(types).toContain('refrain');
        expect(types).toContain('montee');
    });

    it("mesure l'énergie seconde par seconde", () => {
        const canal = new Float32Array(2000).fill(0.5, 1000);
        const energie = energieParSeconde(canal, 1000);
        expect(energie[0]).toBe(0);
        expect(energie[1]).toBeCloseTo(0.5);
    });
});

describe('le niveau suit la musique', () => {
    beforeEach(() => {
        reinitialiserBusJeu();
        arreterBoss();
        activerModeHistoire();
        definirModeDifficulte('dur');
        definirBiomeActif('lave');
        etat.plateau = creerPlateau();
        etat.pieceActuelle = null;
        demarrerSuiviMonde('monde_lave');
    });
    afterEach(() => {
        arreterSuiviMonde();
        desactiverModeHistoire();
        definirModeDifficulte('moyen');
        definirBiomeActif('classique');
    });

    it('accélère au refrain, double les points et ralentit au pont', () => {
        const normale = vitesseHistoireMs();
        avancerJusqua('refrain');
        expect(store.surtensionActive).toBe(true);
        expect(multiplicateurPointsMusique()).toBe(2);
        expect(vitesseHistoireMs()).toBeCloseTo(normale / MODES_DIFFICULTE.dur.surtension);
        avancerJusqua('pont');
        expect(vitesseHistoireMs()).toBeGreaterThan(normale);
        expect(multiplicateurPointsMusique()).toBe(1);
    });

    it('fait monter les interférences annoncées au refrain', () => {
        avancerJusqua('refrain');
        const rangees = etat.plateau.filter((l) => l.includes(COULEUR_INTERFERENCE));
        expect(rangees).toHaveLength(MODES_DIFFICULTE.dur.interferences);
        for (const l of rangees) expect(l.filter((c) => c === 0)).toHaveLength(1);
    });

    it('un monde peut limiter les rangées de son refrain', () => {
        store.histoire.difficulte.config = {
            ...store.histoire.difficulte.config,
            interferencesMax: 1,
        };
        avancerJusqua('refrain');
        expect(etat.plateau.filter((l) => l.includes(COULEUR_INTERFERENCE))).toHaveLength(1);
    });

    it('les lignes effacées pendant la montée bloquent les interférences', () => {
        avancerJusqua('montee');
        expect(contrerInterferences(4)).toBe(MODES_DIFFICULTE.dur.interferences);
        avancerJusqua('refrain');
        expect(etat.plateau.flat().every((c) => c === 0)).toBe(true);
    });

    it('laisse souffler entre deux vagues quand le morceau est rapide', () => {
        definirBiomeActif('cyber');
        demarrerSuiviMonde('monde_cyber');
        const vagues = [];
        ecouter('musique:section', ({ interferences }) => vagues.push(interferences));
        for (let s = 0; s < 120; s += 0.5) {
            etat.plateau = creerPlateau();
            tickSectionsMusique(500);
        }
        const refrains = vagues.filter((n) => n > 0).length;
        expect(refrains).toBeGreaterThan(1);
        expect(refrains).toBeLessThanOrEqual(3);
    });

    it('épargne un plateau presque plein', () => {
        for (let l = 6; l < 20; l++) etat.plateau[l][0] = '#fff';
        expect(monterInterferences(3, 4)).toBe(0);
    });

    it('ne coince jamais la pièce en cours', () => {
        etat.pieceActuelle = { type: 'O', rotation: 0, x: 4, y: 18 };
        expect(estPositionValide(etat.pieceActuelle)).toBe(true);
        monterInterferences(3, 0);
        expect(estPositionValide(etat.pieceActuelle)).toBe(true);
    });

    it('ne change rien dans le monde zen', () => {
        demarrerSuiviMonde('monde_paradoxe');
        for (let i = 0; i < 2000; i++) tickSectionsMusique(100);
        expect(store.surtensionActive).toBe(false);
    });

    it('remet tout à zéro quand la partie s’arrête', () => {
        avancerJusqua('refrain');
        arreterSuiviMonde();
        expect(store.surtensionActive).toBe(false);
        expect(store.multGraviteMusique).toBe(1);
    });
});
