import { CUTSCENES_POST_MONDE } from '../js/histoire-textes/cutscenes-post-monde.js';
import { CUTSCENES_VICTOIRE_BOSS } from '../js/histoire-textes/cutscenes-boss-victoire.js';
import { CUTSCENES_ENTREE } from '../js/histoire-textes/cutscenes-entree.js';
import { SCENE_DEFAUT_POST_MONDE } from '../js/histoire/histoire-narratif.js';
import { INTERLUDES } from '../js/histoire-textes/interludes.js';
import { INTERLUDES_PAR_MONDE } from '../js/histoire/histoire-manager-post-monde.js';
import { MONDES_CAMPAGNE_PRINCIPALE } from './etats-histoire-base.mjs';

/** La scène jouée après chaque monde : son post-monde, ou la halte qui le remplace. */
export const SCENES_APRES_MONDE = {
    ...Object.fromEntries(
        Object.entries(INTERLUDES_PAR_MONDE).map(([id, cle]) => [id, INTERLUDES[cle]])
    ),
    ...CUTSCENES_POST_MONDE,
};

/** @param {unknown} cutscene */
function obtenirSceneEntreeCutscene(cutscene) {
    if (!cutscene) return null;
    if (Array.isArray(cutscene)) return cutscene[0]?.scene ?? null;
    if (typeof cutscene === 'object' && cutscene !== null) {
        if ('scene' in cutscene && cutscene.scene) return cutscene.scene;
        const lignes = /** @type {{ lignes?: { scene?: string }[] }} */ (cutscene).lignes;
        return lignes?.[0]?.scene ?? null;
    }
    return null;
}

/** Scène PNG attendue à la première visite (16 mondes campagne principale). */
export const SCENES_ENTREE_CAMPAGNE = Object.fromEntries(
    MONDES_CAMPAGNE_PRINCIPALE.map((id) => [id, obtenirSceneEntreeCutscene(CUTSCENES_ENTREE[id])])
);

export const MONDES_ENTREE_SECRETS = ['monde_miroir', 'monde_trame', 'monde_paradoxe'];

/** Scènes d'entrée des mondes secrets (fin de campagne). */
export const SCENES_ENTREE_SECRETS = Object.fromEntries(
    MONDES_ENTREE_SECRETS.map((id) => [id, obtenirSceneEntreeCutscene(CUTSCENES_ENTREE[id])])
);

/** @param {string} mondeId */
export function obtenirScenePostMonde(mondeId) {
    const scene = obtenirSceneEntreeCutscene(SCENES_APRES_MONDE[mondeId]);
    return scene ?? SCENE_DEFAUT_POST_MONDE[mondeId] ?? null;
}

/**
 * Début d'une réplique, échappé pour servir de motif.
 * Les marqueurs sont déduits des textes : réécrire un dialogue ne casse plus les tests.
 * @param {string} texte
 */
function motifExtrait(texte) {
    const echappe = texte.slice(0, 28).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // L'affichage remplace certaines espaces par des insécables.
    return new RegExp(echappe.replace(/ /g, '\\s'), 'i');
}

/**
 * Motif de la première réplique d'un personnage dans une humeur donnée.
 * @param {unknown} cutscene
 * @param {string} personnage
 * @param {string} humeur
 */
export function pivotReplique(cutscene, personnage, humeur) {
    const ligne = extraireLignesCutsceneDonnees(cutscene).find(
        (l) => l.personnage === personnage && l.humeur === humeur
    );
    if (!ligne?.texte) throw new Error(`Aucune réplique ${personnage} / ${humeur}`);
    return motifExtrait(ligne.texte);
}

/** @param {unknown} cutscene @returns {string[]} */
function textesCutscene(cutscene) {
    return extraireLignesCutsceneDonnees(cutscene)
        .map((l) => l.texte ?? '')
        .filter(Boolean);
}

/** Première et dernière répliques attendues à l'écran. @param {unknown} cutscene */
function motifsExtremites(cutscene) {
    const textes = textesCutscene(cutscene);
    return textes.length ? [motifExtrait(textes[0]), motifExtrait(textes.at(-1))] : [];
}

/** Marqueurs texte post-victoire par monde (audit D — 15 mondes). */
export const MARQUEURS_NARRATIFS_POST_MONDE = Object.fromEntries(
    Object.entries(SCENES_APRES_MONDE).map(([id, entree]) => [id, motifsExtremites(entree)])
);

/** Marqueurs narratifs attendus dans le flux post-victoire (audit D15). */
export const MARQUEURS_NARRATIFS_CAMPAGNE = {
    ...MARQUEURS_NARRATIFS_POST_MONDE,
    monde_prologue: [/CHAPITRE I\b/i],
    monde_boss_1: [...motifsExtremites(CUTSCENES_VICTOIRE_BOSS.brasier), /CHAPITRE II\b/i],
    monde_boss_2: [...motifsExtremites(CUTSCENES_VICTOIRE_BOSS.sentinelle), /CHAPITRE III\b/i],
    monde_boss_3: [/CHAPITRE IV\b/i],
    monde_boss_4: [/FINALE/i],
    monde_finale: [/LIGNE|silencieux/i],
};

export const SCENES_VICTOIRE_BOSS = {
    brasier: { debut: 'seuil_brasier' },
    sentinelle: { debut: 'seuil_sentinelle' },
    archiviste: { debut: 'seuil_archiviste', fin: 'labo' },
    avantgarde: { debut: 'seuil_avantgarde', fin: 'seuil_avantgarde' },
    distorsion: { debut: 'antre_distorsion', fin: 'fin_lumineuse' },
};

/** Pivot humeur portrait — première réplique ROBO/VERA avec humeur explicite (audit D). */
export const HUMEURS_POST_MONDE_PIVOT = Object.fromEntries(
    Object.entries(SCENES_APRES_MONDE)
        .map(([mondeId, entree]) => {
            const ligne = extraireLignesCutsceneDonnees(entree).find(
                (l) => l.humeur && (l.personnage === 'robo' || l.personnage === 'vera')
            );
            if (!ligne) return null;
            return [
                mondeId,
                {
                    personnage: ligne.personnage,
                    humeur: ligne.humeur,
                    pivot: motifExtrait(ligne.texte),
                },
            ];
        })
        .filter((entree) => entree !== null)
);

/** @param {unknown} cutscene */
function extraireLignesCutsceneDonnees(cutscene) {
    if (!cutscene) return [];
    if (Array.isArray(cutscene)) return cutscene;
    return (
        /** @type {{ lignes?: { personnage?: string, texte?: string, humeur?: string }[] }} */ (
            cutscene
        ).lignes ?? []
    );
}

/** Pivot humeur entrée — première réplique portraitée avec humeur (audit D1/D4). */
export const HUMEURS_ENTREE_PIVOT = Object.fromEntries(
    Object.entries(CUTSCENES_ENTREE)
        .map(([mondeId, entree]) => {
            const ligne = extraireLignesCutsceneDonnees(entree).find(
                (l) =>
                    l.humeur &&
                    (l.personnage === 'robo' ||
                        l.personnage === 'vera' ||
                        l.personnage === 'distorsion')
            );
            if (!ligne?.texte) return null;
            return [
                mondeId,
                {
                    personnage: ligne.personnage,
                    humeur: ligne.humeur,
                    pivot: motifExtrait(ligne.texte),
                },
            ];
        })
        .filter((entree) => entree !== null)
);
