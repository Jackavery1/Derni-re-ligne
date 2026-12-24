/** Vie des portraits pendant un dialogue : bouche qui parle, regard vers l'interlocuteur. */

/** Sous ce seuil, la bouche est considérée comme fermée. */
export const SEUIL_BOUCHE_OUVERTE = 0.14;

/**
 * Ouverture de la bouche pendant qu'un texte s'écrit : des syllabes irrégulières.
 * @param {number} t secondes
 * @returns {number} de 0 (fermée) à 1 (grande ouverte)
 */
export function ouvertureParole(t) {
    const syllabe = Math.abs(Math.sin(t * 10.5));
    const phrase = 0.62 + 0.38 * Math.sin(t * 3.7 + Math.sin(t * 1.9));
    return Math.min(1, syllabe * phrase);
}

/**
 * Paramètres vivants d'un portrait. Les deux côtés de la scène se font face.
 * @param {{ parle: boolean, texteEnCours: boolean, cote: 'gauche'|'droite'|'centre', aDeux: boolean, t: number, effetsReduits: boolean }} o
 * @returns {{ parole: number, regardX: number }}
 */
export function calculerVieDialogue(o) {
    if (o.effetsReduits) return { parole: 0, regardX: 0 };
    const sens = o.cote === 'gauche' ? 1 : o.cote === 'droite' ? -1 : 0;
    // Celui qui écoute fixe l'autre ; celui qui parle le quitte parfois des yeux.
    const intensite = !o.aDeux ? 0 : o.parle ? 0.45 + 0.45 * Math.sin(o.t * 0.9) : 1;
    return {
        parole: o.parle && o.texteEnCours ? ouvertureParole(o.t) : 0,
        regardX: sens * intensite,
    };
}
