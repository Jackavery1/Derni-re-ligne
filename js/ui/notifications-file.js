/**
 * File commune à toutes les annonces du haut de l'écran : une seule à la fois, et jamais
 * pendant qu'un autre texte se lit (cinématique, bilan de monde, message de VERA…).
 */
const ATTENTE_ECRAN_LIBRE_MS = 400;
const TEXTES_PRIORITAIRES = [
    '#ecran-histoire-cutscene.actif',
    '#overlay-recap-monde:not(.element-masque)',
    '.boss-presentation-visible',
    '#zone-notifs-jeu > .visible',
].join(', ');

/** @type {{ item: any, afficher: (item: any, terminer: () => void) => boolean | void }[]} */
const attente = [];
let enCours = false;
/** @type {ReturnType<typeof setTimeout> | null} */
let reprise = null;

/** Une annonce ou un texte occupe déjà l'attention du joueur. */
export function texteAffiche() {
    return Boolean(document.querySelector?.(TEXTES_PRIORITAIRES));
}

function afficherProchaine() {
    if (typeof document === 'undefined' || enCours || attente.length === 0) return;
    const silence = /** @type {any} */ (globalThis).__NEO_SILENT_NOTIFS__;
    if (!silence && texteAffiche()) {
        reprise ??= setTimeout(() => {
            reprise = null;
            afficherProchaine();
        }, ATTENTE_ECRAN_LIBRE_MS);
        return;
    }
    enCours = true;
    const { item, afficher } = /** @type {(typeof attente)[number]} */ (attente.shift());
    const terminer = () => {
        enCours = false;
        afficherProchaine();
    };
    if (silence) {
        terminer();
        return;
    }
    if (afficher(item, terminer) === false) terminer();
}

/**
 * @param {{ afficher: (item: any, terminer: () => void) => boolean | void }} config
 */
export function creerFileNotifications({ afficher }) {
    return {
        /** @param {unknown} item */
        ajouter(item) {
            attente.push({ item, afficher });
            afficherProchaine();
        },
        vider() {
            for (let i = attente.length - 1; i >= 0; i--) {
                if (attente[i].afficher === afficher) attente.splice(i, 1);
            }
        },
    };
}
