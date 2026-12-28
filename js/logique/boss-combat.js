/** Combat boss — dégâts, phases, victoire et attaques spéciales. */
import { t } from '../i18n/langue.js';
import { CONFIG } from '../config/config-jeu.js';
import { store } from '../etat/store-jeu.js';
import { etat } from '../etat/store-jeu.js';
import { AudioMoteur } from '../audio/audio.js';
import { vibrerBossAttaque } from '../audio/haptique.js';
import { modeHistoireEnCours } from '../etat/mode-histoire.js';
import { creerParticulesExplosion } from '../etat/particules-spawn.js';
import { enregistrerVictoireBossTimer } from '../achievements/achievements-histoire.js';
import {
    notifierPhaseBoss,
    notifierPhaseBossParPv,
    victoireObjectifDeclenchee,
} from './gestionnaire-difficulte.js';
import {
    reagirRoboBossAttaque,
    reagirRoboBossDegats,
    reagirRoboBossVaincu,
} from '../ui/mascotte-robo.js';
import { appliquerAttaqueBoss, degelColonnes, preparerAttaqueBoss } from './boss-attaques.js';
import { afficherIntertitre } from '../ui/intertitre-ui.js';
import { mettreAJourAnnonceAttaque } from '../ui/boss-annonce-ui.js';

/** @type {Record<string, string>} */
export const SONS_ATTAQUE_BOSS = {
    rangee_braise: 'boss_braise',
    colonne_gelee: 'boss_gel',
    inverser_controles: 'boss_controles',
    faux_fantome: 'boss_fantome',
    distorsion_plateau: 'boss_distorsion',
    permutation_colonnes: 'boss_permutation',
};

/** @param {string} typeAttaque */
export function obtenirSonAttaqueBoss(typeAttaque) {
    return SONS_ATTAQUE_BOSS[typeAttaque] ?? null;
}

function jouerSonAttaqueBoss(typeAttaque) {
    const son = obtenirSonAttaqueBoss(typeAttaque);
    if (son && !AudioMoteur.muet) AudioMoteur.son(son);
}
import {
    enqueueDialogueBoss,
    notifierTransitionPhaseBoss,
    notifierSeuilsPvBoss,
    notifierQuasiVaincuBoss,
} from '../histoire/boss-dialogues.js';
import { DUREE_VICTOIRE_BOSS_MS } from './boss-jeu-constantes.js';
import { mettreAJourHPBarBoss } from '../ui/boss-ui-hud.js';
import { premiereRencontreAttaque } from '../ui/infobulles-contexte.js';

/** @returns {import('./boss-attaques.js').ContexteAttaqueBoss} */
function ctxAttaque() {
    return {
        plateau: etat.plateau,
        effets: store.histoire.boss.effets,
        bossActif: store.histoire.boss.actif,
        bossEtat: store.histoire.boss,
    };
}

/** @param {{ id?: string, attaqueIntervalleMs?: number, phases?: { pvSeuil?: number }[] }} boss */
export function obtenirIntervalleAttaqueBoss(boss) {
    const base = boss.attaqueIntervalleMs ?? 15000;
    // Dernière phase de la Distorsion : elle s'énerve.
    const seuilRage = boss.phases?.at(-1)?.pvSeuil ?? 12;
    if (boss.id === 'distorsion' && store.histoire.boss.pv <= seuilRage) {
        return Math.round((base * 9) / 13);
    }
    return base;
}

/** @param {number} nbLignes */
export function endommagerBossCombat(nbLignes) {
    if (!store.histoire.boss.actif || store.histoire.boss.vaincu) return;
    store.histoire.boss.pv = Math.max(0, store.histoire.boss.pv - nbLignes);
    mettreAJourHPBarBoss();
    reagirRoboBossDegats();

    const boss = store.histoire.boss.actif;
    const pctRestant = (store.histoire.boss.pv / boss.pvMax) * 100;
    if (modeHistoireEnCours()) {
        notifierQuasiVaincuBoss(pctRestant);
    }

    if (store.histoire.boss.pv <= 0) {
        declencherVictoireBoss();
    }
}

export function declencherVictoireBoss() {
    if (store.histoire.boss.vaincu) return;
    store.histoire.boss.vaincu = true;
    mettreAJourAnnonceAttaque();
    store.histoire.boss.timerVaincu = DUREE_VICTOIRE_BOSS_MS;
    if (store.histoire.boss.timerDebut) {
        enregistrerVictoireBossTimer(store.histoire.boss.timerDebut);
    }

    const boss = store.histoire.boss.actif;
    const texte = boss?.texteDefaite ?? boss?.texteDefaite_normal ?? t('Défaite...');
    enqueueDialogueBoss(texte);
    afficherIntertitre({
        titre: t('GARDIEN VAINCU !'),
        texte: boss?.nom ?? '',
        dureeMs: DUREE_VICTOIRE_BOSS_MS + 500,
        victoire: true,
    });
    reagirRoboBossVaincu();

    for (let i = 0; i < 20; i++) {
        const x = Math.floor(Math.random() * CONFIG.colonnes);
        const y = Math.floor(Math.random() * 6);
        creerParticulesExplosion(x, y, boss?.couleur ?? '#ffe600');
    }
    if (!AudioMoteur.muet) AudioMoteur.son('tetris');

    setTimeout(() => {
        if (victoireObjectifDeclenchee()) return;
        import('./actions-jeu.js').then(({ obtenirActions }) => {
            obtenirActions().terminerPartie?.(true);
        });
    }, DUREE_VICTOIRE_BOSS_MS);
}

/** Le joueur voit chaque attaque venir ; la toute première de son genre lui laisse le temps de lire. */
export const PREAVIS_ATTAQUE_MS = 3500;
export const PREAVIS_PREMIERE_MS = 6500;

/** Choisit la prochaine attaque un peu avant qu'elle tombe, pour la montrer. */
export function annoncerAttaqueBoss() {
    const combat = store.histoire.boss;
    if (combat.annonce || combat.timerAttaque > PREAVIS_ATTAQUE_MS) return;
    combat.annonce = preparerAttaqueBoss(combat.actif, combat.phase, ctxAttaque());
    if (combat.annonce && premiereRencontreAttaque(combat.annonce.type)) {
        combat.timerAttaque = PREAVIS_PREMIERE_MS;
    }
}

export function executerAttaqueBossCombat() {
    const combat = store.histoire.boss;
    if (!combat.actif || combat.vaincu) return;
    combat._flashAttaque = true;
    vibrerBossAttaque();
    reagirRoboBossAttaque();
    setTimeout(() => {
        if (combat.actif) combat._flashAttaque = false;
    }, 280);

    const attaque = combat.annonce ?? preparerAttaqueBoss(combat.actif, combat.phase, ctxAttaque());
    combat.annonce = null;
    if (!attaque) return;
    const resultat = appliquerAttaqueBoss(attaque, ctxAttaque());
    if (resultat === false) enqueueDialogueBoss(t('🔥 BRAISE CONTENUE'));
    else jouerSonAttaqueBoss(attaque.type);
}

export function degelColonnesBoss() {
    degelColonnes(etat.plateau, store.histoire.boss.effets);
}

export function verifierPhaseBoss() {
    const boss = store.histoire.boss.actif;
    if (!boss) return;

    const pctRestant = (store.histoire.boss.pv / boss.pvMax) * 100;

    if (modeHistoireEnCours()) {
        notifierSeuilsPvBoss(pctRestant);
        notifierPhaseBossParPv(boss.id, pctRestant);
    }

    const phaseAvant = store.histoire.boss.phase;

    if (!boss.phases) return;

    for (let i = boss.phases.length - 1; i >= 0; i--) {
        const phase = boss.phases[i];
        const seuilPhase = phase.pvSeuil ?? boss.pvMax;
        if (store.histoire.boss.pv <= seuilPhase && store.histoire.boss.phase < i) {
            store.histoire.boss.phase = i;
            if (modeHistoireEnCours()) {
                notifierTransitionPhaseBoss(phaseAvant, store.histoire.boss.phase);
            } else {
                enqueueDialogueBoss(t('⚠ NOUVELLE PHASE'));
            }
            if (!AudioMoteur.muet) AudioMoteur.son('niveau');
            // La nouvelle phase s'annonce comme les autres attaques : personne n'est pris par surprise.
            store.histoire.boss.annonce = null;
            store.histoire.boss.timerAttaque = Math.min(
                store.histoire.boss.timerAttaque,
                PREAVIS_ATTAQUE_MS
            );
            if (store.histoire.boss.phase !== phaseAvant) {
                notifierPhaseBoss(boss.id, store.histoire.boss.phase);
            }
            break;
        }
    }
}
