/** Un écran à 120 Hz n'a pas besoin de 120 dessins par seconde : le téléphone chauffe pour rien. */

/** Un écran à 120 ou 144 Hz dessine une image sur deux ; à 60 ou 90 Hz, toutes. */
export const INTERVALLE_JEU_MS = 10;
/** Décor et portraits : 30 images par seconde suffisent. */
export const INTERVALLE_DECOR_MS = 30;

/**
 * Répond vrai quand il est temps de dessiner une nouvelle image.
 * @param {number} intervalleMs temps minimal entre deux dessins
 * @returns {(timestamp: number) => boolean}
 */
export function creerLimiteurImages(intervalleMs) {
    let dernier = -Infinity;
    return (timestamp) => {
        const ecart = timestamp - dernier;
        if (ecart >= 0 && ecart < intervalleMs) return false;
        dernier = timestamp;
        return true;
    };
}
