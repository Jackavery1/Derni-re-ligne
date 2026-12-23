/** Utilitaires partagés — portraits canvas (couche statique + cache). */

export function seedFraction(index) {
    return Math.abs(Math.sin(index * 12.9898 + 78.233) * 43758.5453) % 1;
}

/**
 * @param {Record<string, number | boolean | number[]>} params
 * @returns {'calme'|'agressif'|'vacillant'}
 */
export function etatBossDepuisParams(params) {
    if (params.vacillant === true) return 'vacillant';
    if (/** @type {number} */ (params.vitesseAnim ?? 1) > 1.2) return 'agressif';
    return 'calme';
}
