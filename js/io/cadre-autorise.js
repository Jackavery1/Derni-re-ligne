/** Domaines où itch.io sert les jeux, dans un cadre de sa propre page. */
const HOTES_DE_JEUX = ['itch.zone', 'itch.io'];

/**
 * Le jeu refuse d'être affiché dans la page d'un autre site, sauf sur une plateforme de jeux.
 * @param {string} hote domaine qui sert le jeu
 */
export function cadreAutorise(hote) {
    return HOTES_DE_JEUX.some((h) => hote === h || hote.endsWith(`.${h}`));
}
