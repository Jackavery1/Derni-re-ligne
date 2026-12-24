export const LARGEUR_PANNEAU_SEL_DESKTOP = 380;
/** Sur un écran étroit et haut, la fiche s'ouvre par le bas et ne prend pas de place à droite. */
export const SEUIL_PANNEAU_SEL_MOBILE = 768;

const MARGE_BORD = 22;
/** Deux lignes de texte sous le monde. */
const HAUTEUR_NOM = 30;
export const TAILLE_NOM = 12;
/** En dessous, les noms se chevauchent : seul celui du monde choisi s'affiche. */
const LARGEUR_NOM = 84;
const RAYON_MAX = 44;
const RAYON_MIN = 14;

/** @param {number} largeur @param {number} hauteur */
export function ficheEnBas(largeur, hauteur) {
    return largeur <= SEUIL_PANNEAU_SEL_MOBILE && hauteur >= largeur;
}

/**
 * Sur téléphone, la fiche cacherait les mondes : elle attend qu'on en touche un.
 * @param {number} largeur
 * @param {number} hauteur
 */
export function ficheOuverteDEmblee(largeur, hauteur) {
    return !ficheEnBas(largeur, hauteur) && hauteur > 500;
}

/**
 * Rectangle libre pour les mondes : sous l'en-tête, au-dessus du bouton retour,
 * à gauche de la fiche quand elle est ouverte sur grand écran.
 * @param {{ largeur: number, hauteur: number, haut: number, bas: number, panneauOuvert: boolean }} ecran
 */
export function calculerZoneConstellation({ largeur, hauteur, haut, bas, panneauOuvert }) {
    const droite = panneauOuvert && !ficheEnBas(largeur, hauteur) ? LARGEUR_PANNEAU_SEL_DESKTOP : 0;
    return {
        x: MARGE_BORD,
        y: haut + MARGE_BORD,
        largeur: largeur - droite - MARGE_BORD * 2,
        hauteur: hauteur - haut - bas - MARGE_BORD * 2,
    };
}

/** Écart régulier d'un monde à l'autre, pour que la grille ressemble à un ciel et pas à un tableau. */
function ecart(index, sel) {
    return Math.sin(index * 2.4 + sel) * 0.5;
}

/**
 * Répartit les mondes sur la zone, dans l'ordre de lecture, sans chevauchement ni débordement.
 * @param {number} nombre
 * @param {{ x: number, y: number, largeur: number, hauteur: number }} zone
 * @returns {{ rayon: number, nomsVisibles: boolean, largeurNom: number, positions: { x: number, y: number }[] }}
 */
export function disposerConstellation(nombre, zone) {
    let meilleur = { note: 0, rayon: 0, lignes: 1, colonnes: nombre };
    for (let lignes = 1; lignes <= nombre; lignes++) {
        const colonnes = Math.ceil(nombre / lignes);
        const rayon = Math.min(zone.largeur / colonnes, zone.hauteur / lignes - HAUTEUR_NOM) * 0.36;
        // À taille presque égale, mieux vaut des colonnes assez larges pour écrire les noms.
        const note = zone.largeur / colonnes >= LARGEUR_NOM ? rayon * 1.3 : rayon;
        if (note > meilleur.note) meilleur = { note, rayon, lignes, colonnes };
    }
    const { lignes, colonnes } = meilleur;
    const rayon = Math.max(RAYON_MIN, Math.min(RAYON_MAX, meilleur.rayon));
    const caseL = zone.largeur / colonnes;
    const caseH = zone.hauteur / lignes;
    const nomsVisibles = caseL >= LARGEUR_NOM;
    const jeuLibre = Math.max(0, caseL / 2 - rayon - 4);
    const jeuX = nomsVisibles ? jeuLibre / 2 : jeuLibre;
    const jeuY = Math.max(0, (caseH - HAUTEUR_NOM) / 2 - rayon - 4);
    const positions = [];
    for (let i = 0; i < nombre; i++) {
        const ligne = Math.floor(i / colonnes);
        const surLaLigne = Math.min(colonnes, nombre - ligne * colonnes);
        const debut = zone.x + (zone.largeur - surLaLigne * caseL) / 2;
        positions.push({
            x: debut + ((i % colonnes) + 0.5) * caseL + ecart(i, 0) * jeuX,
            y: zone.y + (ligne + 0.5) * caseH - HAUTEUR_NOM / 2 + ecart(i, 1.3) * jeuY * 1.6,
        });
    }
    // Un nom plus étroit que sa case, décalage compris, ne touche ni son voisin ni le bord.
    // Affiché seul, il peut déborder de sa case jusqu'aux bords de l'écran.
    const largeurNom = caseL - jeuX + (nomsVisibles ? -6 : MARGE_BORD);
    return { rayon, nomsVisibles, largeurNom, positions };
}

/**
 * Coupe un nom en deux lignes si besoin, puis réduit la police si un mot reste trop long.
 * @param {string} nom
 * @param {number} largeurMax
 * @param {(texte: string) => number} mesurer largeur du texte à TAILLE_NOM
 * @returns {{ lignes: string[], taille: number }}
 */
export function mettreEnPageNom(nom, largeurMax, mesurer) {
    const mots = nom.split(' ');
    const largeur = (lignes) => Math.max(...lignes.map(mesurer));
    let lignes = [nom];
    if (mesurer(nom) > largeurMax) {
        for (let i = 1; i < mots.length; i++) {
            const essai = [mots.slice(0, i).join(' '), mots.slice(i).join(' ')];
            if (largeur(essai) < largeur(lignes)) lignes = essai;
        }
    }
    return { lignes, taille: Math.min(1, largeurMax / largeur(lignes)) * TAILLE_NOM };
}
