const CONTRASTE_MIN = 4.5;
/** Teinte la plus claire qu'un panneau de jeu prend derrière un texte. */
const FOND_PANNEAU = '#151528';

/** @param {string} hex @returns {[number, number, number]} */
function composantes(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** @param {number[]} rgb */
function luminance(rgb) {
    const [r, g, b] = rgb.map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Éclaircit une couleur de monde trop sombre pour un texte. Les panneaux restent foncés dans tous
 * les mondes, même quand le plateau est clair (Miroir, Paradoxe).
 * @param {string} couleur
 */
export function rendreLisible(couleur) {
    const base = luminance(composantes(FOND_PANNEAU));
    let rgb = composantes(couleur);
    while ((luminance(rgb) + 0.05) / (base + 0.05) < CONTRASTE_MIN) {
        rgb = /** @type {[number, number, number]} */ (
            rgb.map((v) => Math.min(255, Math.ceil(v + (255 - v) * 0.1)))
        );
    }
    return `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
