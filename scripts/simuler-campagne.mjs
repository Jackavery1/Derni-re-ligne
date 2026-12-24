/**
 * Fait jouer un robot dans les mondes de la campagne, en temps accéléré, pour comparer leur
 * difficulté. Ce n'est pas un vrai joueur : seules les différences entre mondes comptent.
 *
 *   npm start                                   (dans un autre terminal)
 *   node scripts/simuler-campagne.mjs [mode] [profil] [parties] [mondes,séparés,par,virgules]
 */
import { readFileSync } from 'fs';
import { chromium } from '@playwright/test';

/** Délai de réflexion par pièce (ms) et part de placements ratés. */
const PROFILS = {
    debutant: { reflexion: 2000, erreurs: 0.25 },
    occasionnel: { reflexion: 1400, erreurs: 0.12 },
    habitue: { reflexion: 900, erreurs: 0.05 },
};

const [, , mode = 'moyen', nomProfil = 'occasionnel', parties = '10', liste] = process.argv;
const profil = PROFILS[nomProfil];
if (!profil) throw new Error(`Profil inconnu : ${nomProfil} (${Object.keys(PROFILS).join(', ')})`);

const { SEQUENCE_HISTOIRE } = JSON.parse(
    readFileSync(new URL('../data/histoire-donnees.json', import.meta.url), 'utf8')
);
const tous = SEQUENCE_HISTOIRE.map((m) => m.id);
const mondes = liste ? liste.split(',') : tous.filter((id) => id !== 'monde_paradoxe');

/** Exécuté dans la page : joue `parties` fois le monde et renvoie les résultats. */
async function jouerDansLaPage({ mondeId, parties, reflexion, erreurs }) {
    const { store, etat } = await import('/js/etat/store-jeu.js');
    const tick = await import('/js/logique/boucle-jeu-tick.js');
    const { obtenirActions, configurerActionsJeu } = await import('/js/logique/actions-jeu.js');
    const { extraireForme } = await import('/js/logique/moteur-piece.js');
    const { obtenirDecalageDistorsionBoss } = await import('/js/logique/boss-jeu.js');
    const { meteo } = await import('/js/logique/meteo-etat.js');
    const { TETROMINOS, CONFIG } = await import('/js/config/config-jeu.js');
    const { actionMiroir } = await import('/js/histoire/mecaniques-histoire.js');
    const { definirBiomeActif } = await import('/js/etat/store-jeu.js');
    const { activerModeHistoire } = await import('/js/etat/mode-histoire.js');
    const { SEQUENCE_HISTOIRE } = await import('/js/histoire/histoire-donnees-exports.js');
    const { ecouter } = await import('/js/etat/bus-jeu.js');
    const { lignes: L, colonnes: C } = CONFIG;
    const PAS_MS = 16;
    const DUREE_MAX_MS = 25 * 60000;

    // L'horloge du jeu avance avec la simulation, pas avec la montre.
    window.requestAnimationFrame = () => 1;
    let horloge = Date.now();
    let chrono = performance.now();
    Date.now = () => horloge;
    performance.now = () => chrono;

    let mort = false;
    let mission = null;
    configurerActionsJeu({
        // La fin victorieuse arrive en différé : elle tomberait dans la partie suivante.
        terminerPartie: (gagnee) => {
            if (!gagnee) mort = true;
        },
    });
    ecouter('mission:accomplie', () => {
        mission = store.histoire.difficulte.lignesEffacees;
    });

    activerModeHistoire();
    store.histoire.mondeActuel = mondeId;
    definirBiomeActif(SEQUENCE_HISTOIRE.find((m) => m.id === mondeId).biomeId);
    const A = obtenirActions();
    const { assurerRessourcesPartie } = await import('/js/io/prefetch-ressources-partie.js');
    await assurerRessourcesPartie();

    const cellules = (forme) =>
        forme.flatMap((rangee, y) => rangee.flatMap((c, x) => (c ? [[x, y]] : [])));

    /** Hauteur totale, bosses et trous d'un plateau : plus la note est haute, mieux c'est. */
    function noterPlateau(reste, faites) {
        let total = 0;
        let bosses = 0;
        let trous = 0;
        let avant = null;
        for (let col = 0; col < C; col++) {
            let haut = 0;
            while (haut < L && !reste[haut][col]) haut++;
            for (let j = haut; j < L; j++) if (!reste[j][col]) trous++;
            if (avant !== null) bosses += Math.abs(avant - (L - haut));
            avant = L - haut;
            total += avant;
        }
        return { total, note: -0.51 * total + 0.76 * faites - 0.9 * trous - 0.18 * bosses };
    }

    /** Tous les placements possibles, du meilleur au pire. */
    function classerPlacements(piece) {
        const objectif = store.histoire.difficulte?.mission;
        const vise = objectif && !objectif.accomplie ? objectif.type : '';
        const nbRotations = piece.reliqueForme ? 1 : TETROMINOS[piece.type].rotations.length;
        const options = [];
        const derive = meteo.decalageForce + obtenirDecalageDistorsionBoss();
        for (let r = 0; r < nbRotations; r++) {
            const blocs = cellules(extraireForme(piece, r));
            const libre = (x, y) =>
                blocs.every(
                    ([a, b]) =>
                        x + a >= 0 && x + a < C && y + b < L && !etat.plateau[y + b]?.[x + a]
                );
            for (let depart = -2; depart < C; depart++) {
                let x = depart;
                let y = piece.y;
                if (!libre(x, y)) continue;
                while (libre(x, y + 1)) y++;
                // Courant et distorsion poussent la pièce à la pose : le robot en tient compte.
                if (derive && libre(x + derive, y)) x += derive;
                while (libre(x, y + 1)) y++;
                const grille = etat.plateau.map((rangee) => rangee.map(Boolean));
                for (const [a, b] of blocs) grille[y + b][x + a] = true;
                const reste = grille.filter((rangee) => !rangee.every(Boolean));
                const faites = L - reste.length;
                while (reste.length < L) reste.unshift(new Array(C).fill(false));
                const { total, note: base } = noterPlateau(reste, faites);
                let note = base;
                if (vise === 'multi' && total < 90) note += faites >= 2 ? 6 : faites * -3;
                if (vise === 'refrain' && total < 90)
                    note += faites * (store.surtensionActive ? 4 : -2);
                options.push({ r, x: depart, note });
            }
        }
        return options.sort((a, b) => b.note - a.note);
    }

    /** Un geste vers le placement visé ; après 30 gestes, le robot lâche la pièce. */
    function agir(piece, cible, gestes) {
        const nbRotations = piece.reliqueForme ? 1 : TETROMINOS[piece.type].rotations.length;
        if (gestes < 30 && piece.rotation % nbRotations !== cible.r) A.tourner(1);
        else if (gestes < 30 && piece.x !== cible.x) {
            // Un joueur s'adapte aux contrôles inversés, le robot aussi.
            const versDroite =
                piece.x < cible.x !==
                (store.histoire.boss.effets.bossControlesInverses || meteo.controleInverse);
            (versDroite ? A.deplacerDroite : A.deplacerGauche)();
        } else if (actionMiroir('chute') === 'chute') A.chuteRapide();
        else A.deplacerBas();
    }

    const bilan = [];
    for (let n = 0; n < parties; n++) {
        mort = false;
        mission = null;
        etat.pieceActuelle = null;
        A.confirmerRecommencer();
        while (!etat.pieceActuelle) await new Promise((r) => setTimeout(r, 20));
        let temps = 0;
        let pieces = 0;
        let attente = 0;
        let piece = null;
        let cible = null;
        let gestes = 0;
        let victoire = false;
        while (!mort && !victoire && temps < DUREE_MAX_MS) {
            horloge += PAS_MS;
            chrono += PAS_MS;
            temps += PAS_MS;
            tick.mettreAJourTickPartieActive(PAS_MS, chrono);
            tick.mettreAJourTimersEffets(PAS_MS);
            victoire =
                store.histoire.difficulte?.victoireDeclenchee ||
                store.histoire.boss.vaincu === true;
            if (temps % 8000 < PAS_MS) await new Promise((r) => setTimeout(r, 0));
            if (!etat.pieceActuelle) continue;
            if (etat.pieceActuelle !== piece) {
                piece = etat.pieceActuelle;
                pieces++;
                cible = null;
                gestes = 0;
                attente = reflexion * (0.7 + Math.random() * 0.6);
            }
            attente -= PAS_MS;
            if (attente > 0) continue;
            if (!cible) {
                const options = classerPlacements(piece);
                const rang = Math.random() < erreurs ? 1 + Math.floor(Math.random() * 4) : 0;
                cible = options[Math.min(rang, options.length - 1)] ?? { r: 0, x: piece.x };
            }
            attente = 60;
            agir(piece, cible, gestes++);
        }
        const suivi = store.histoire.difficulte;
        bilan.push({
            victoire,
            secondes: temps / 1000,
            pieces,
            lignes: etat.lignes,
            etape: (suivi?.etape ?? 0) + 1,
            objectif: suivi?.config?.objectifLignes ?? 0,
            mission,
            avecMission: Boolean(suivi?.mission),
        });
    }
    return bilan;
}

const mediane = (valeurs) => [...valeurs].sort((a, b) => a - b)[Math.floor(valeurs.length / 2)];

const navigateur = await chromium.launch(
    process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}
);

async function simulerMonde(mondeId) {
    const contexte = await navigateur.newContext({ serviceWorkers: 'block' });
    const page = await contexte.newPage();
    await page.addInitScript((m) => {
        localStorage.setItem('derniereLigne_modeDifficulte', m);
        localStorage.setItem('derniereLigne_introHistoireVue', '1');
    }, mode);
    await page.goto('http://127.0.0.1:3000/');
    await page.waitForFunction(() => document.body.dataset.neoTestReady === '1');
    const bilan = await page.evaluate(jouerDansLaPage, {
        mondeId,
        parties: Number(parties),
        ...profil,
    });
    await contexte.close();
    const gagnees = bilan.filter((p) => p.victoire);
    const reussies = bilan.filter((p) => p.mission !== null);
    return {
        monde: mondeId.replace('monde_', ''),
        'gagné %': Math.round((gagnees.length / bilan.length) * 100),
        'durée (s)': Math.round(mediane((gagnees.length ? gagnees : bilan).map((p) => p.secondes))),
        pièces: mediane(bilan.map((p) => p.pieces)),
        lignes: `${mediane(bilan.map((p) => p.lignes))}/${bilan[0].objectif || 'gardien'}`,
        étapes: [1, 2, 3]
            .map((n) => bilan.filter((p) => !p.victoire && p.etape === n).length)
            .join('/'),
        'mission %': bilan[0].avecMission ? Math.round((reussies.length / bilan.length) * 100) : '',
        'à la ligne': reussies.length ? mediane(reussies.map((p) => p.mission)) : '',
    };
}

console.log(`Mode ${mode}, joueur ${nomProfil}, ${parties} parties par monde`);
const resultats = [];
const file = [...mondes];
await Promise.all(
    [1, 2, 3].map(async () => {
        while (file.length) {
            const resultat = await simulerMonde(file.shift());
            resultats.push(resultat);
            console.log(Object.values(resultat).join(' | '));
        }
    })
);
const ordre = mondes.map((id) => id.replace('monde_', ''));
console.table(resultats.sort((a, b) => ordre.indexOf(a.monde) - ordre.indexOf(b.monde)));
await navigateur.close();
