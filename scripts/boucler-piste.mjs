/**
 * Prépare un morceau à tourner en boucle. Un export Suno finit par un fondu ou un silence :
 * répété tel quel, il laisse un trou. Ici la fin est coupée avant le fondu, puis mélangée au
 * début du morceau. La lecture va de 0 à `fin`, puis reprend à `debut` sans couture audible.
 */

export const FONDU_S = 4;
const PAS_S = 0.01;
/** Un peu de son après `fin` : l'encodage AAC décale légèrement le morceau. */
const MARGE_S = 0.2;
const RECHERCHE_S = 30;
const PIC_MAX = 0.89;

/** Énergie toutes les 10 ms. @param {Float32Array} pcm entrelacé @param {number} hz @param {number} canaux */
function enveloppe(pcm, hz, canaux) {
    const pas = Math.round(hz * PAS_S) * canaux;
    const sortie = new Float32Array(Math.floor(pcm.length / pas));
    for (let i = 0; i < sortie.length; i++) {
        let somme = 0;
        for (let j = i * pas; j < (i + 1) * pas; j++) somme += pcm[j] * pcm[j];
        sortie[i] = Math.sqrt(somme / pas);
    }
    return sortie;
}

function moyenne(valeurs, debut, fin) {
    let somme = 0;
    for (let i = debut; i < fin; i++) somme += valeurs[i];
    return somme / Math.max(1, fin - debut);
}

/** Attaques des notes : c'est ce qui permet de caler la reprise sur le rythme. */
function attaques(env) {
    return env.map((v, i) =>
        i ? Math.max(0, Math.log(v + 1e-4) - Math.log(env[i - 1] + 1e-4)) : 0
    );
}

function ressemblance(a, debutA, debutB, longueur) {
    let ab = 0;
    let aa = 0;
    let bb = 0;
    for (let i = 0; i < longueur; i++) {
        const x = a[debutA + i];
        const y = a[debutB + i];
        ab += x * y;
        aa += x * x;
        bb += y * y;
    }
    return ab / Math.sqrt(aa * bb || 1);
}

/** Meilleur instant de coupe, en secondes : encore sonore, et sur le même temps que le début. */
export function trouverFinBoucle(pcm, hz, canaux) {
    const env = enveloppe(pcm, hz, canaux);
    const fondu = Math.round(FONDU_S / PAS_S);
    const niveauDebut = moyenne(env, 0, fondu);
    const seuil = Math.min(niveauDebut, moyenne(env, 0, env.length)) * 0.6;
    let dernier = env.length;
    const seconde = Math.round(1 / PAS_S);
    while (dernier > fondu * 3 && moyenne(env, dernier - seconde, dernier) < seuil) dernier -= 5;

    const notes = attaques(env);
    const premier = Math.max(fondu * 3, dernier - Math.round(RECHERCHE_S / PAS_S));
    let meilleur = dernier;
    let score = -1;
    for (let fin = premier; fin <= dernier; fin++) {
        const s = ressemblance(notes, fin - fondu, 0, fondu);
        if (s > score) [score, meilleur] = [s, fin];
    }
    return { fin: meilleur * PAS_S, score };
}

/**
 * @param {Float32Array} pcm échantillons entrelacés
 * @param {number} hz
 * @param {number} canaux
 * @returns {{ pcm: Float32Array, debut: number, fin: number, score: number }}
 */
export function creerBoucle(pcm, hz, canaux) {
    const { fin, score } = trouverFinBoucle(pcm, hz, canaux);
    const nFin = Math.round(fin * hz) * canaux;
    const nFondu = Math.round(FONDU_S * hz) * canaux;
    const nMarge = Math.round(MARGE_S * hz) * canaux;
    const sortie = new Float32Array(nFin + nMarge);
    sortie.set(pcm.subarray(0, nFin));
    for (let i = 0; i < nFondu; i++) {
        const angle = ((i / nFondu) * Math.PI) / 2;
        const p = nFin - nFondu + i;
        const v = pcm[p] * Math.cos(angle) + pcm[i] * Math.sin(angle);
        sortie[p] = Math.max(-PIC_MAX, Math.min(PIC_MAX, v));
    }
    sortie.set(pcm.subarray(nFondu, nFondu + nMarge), nFin);
    return { pcm: sortie, debut: FONDU_S, fin: nFin / canaux / hz, score };
}
