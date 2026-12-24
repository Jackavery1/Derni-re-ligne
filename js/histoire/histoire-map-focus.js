import { hauteurCss, largeurCss } from '../logique/canvas-net.js';
import { SEQUENCE_HISTOIRE } from '../histoire/histoire-donnees-exports.js';
import { obtenirEtatHistoire, mondePeutEtreJoue } from './histoire-mondes.js';
import { consommerMondeCibleCarte } from './histoire-navigation.js';
import { logger } from '../io/logger.js';

/** Place occupée à l'écran par ROBO et son monde, au zoom de départ. */
const HAUTEUR_ROBO_PX = 190;
const ZOOM_DEPART = 1.6;
/** Part de la hauteur sous laquelle le monde visé ne descend pas : son nom doit rester visible. */
const RATIO_FOCUS_MAX = 0.68;

const SEQUENCE_FOCUS = [
    'monde_prologue',
    'monde_lave',
    'monde_rouille',
    'monde_boss_1',
    'monde_ocean',
    'monde_foret',
    'monde_glace',
    'monde_boss_2',
    'monde_desert',
    'monde_eclipse',
    'monde_cyber',
    'monde_boss_3',
    'monde_fuochi',
    'monde_cosmos',
    'monde_vide',
    'monde_boss_4',
    'monde_finale',
];

/**
 * @param {{
 *   camera: { y: number, zoom: number, cibleY: number, cibleZoom: number, vitesseLerp: number, scrollMin: number, scrollMax: number, initialise: boolean },
 *   canvasCarte: HTMLCanvasElement | null,
 *   positionsNoeuds: Record<string, { x: number, y: number, rayon: number }>,
 *   noeudSelectionne: string | null,
 * }} etatCarte
 * @param {(noeud: { id: string, monde: object }, doubleTap: boolean) => void} traiterSelection
 */
export function mettreAJourCameraCarte(etatCarte, traiterSelection) {
    const cam = etatCarte.camera;
    cam.y += (cam.cibleY - cam.y) * cam.vitesseLerp;
    cam.zoom += (cam.cibleZoom - cam.zoom) * cam.vitesseLerp;

    if (cam.initialise) return;

    const canvas = etatCarte.canvasCarte;
    if (!canvas) return;
    const h = hauteurCss(canvas);

    const etatHist = obtenirEtatHistoire();
    const navCible = consommerMondeCibleCarte();
    let idCible = navCible ?? 'monde_prologue';
    if (!navCible) {
        const reste = SEQUENCE_FOCUS.find(
            (id) => !etatHist.mondesCompletes.includes(id) && mondePeutEtreJoue(id, etatHist)
        );
        idCible = reste ?? 'monde_finale';
    }

    const pos = etatCarte.positionsNoeuds[idCible];
    if (!pos) return;

    // ROBO est dessiné au-dessus du monde visé : il doit rester sous l'en-tête. Sur un téléphone
    // couché, la place manque : la carte démarre un peu plus petite.
    const hauteurEntete = document.getElementById('histoire-map-header')?.offsetHeight ?? 0;
    const echelle = Math.min(
        1,
        Math.max(0.6, (h * RATIO_FOCUS_MAX - hauteurEntete) / HAUTEUR_ROBO_PX)
    );
    const ZOOM = ZOOM_DEPART * echelle;
    const RATIO_FOCUS_Y = Math.min(
        RATIO_FOCUS_MAX,
        Math.max(0.42, (hauteurEntete + HAUTEUR_ROBO_PX * echelle) / h)
    );

    const cibleY = pos.y - h / 2 + ((0.5 - RATIO_FOCUS_Y) * h) / ZOOM;

    const posFinale = etatCarte.positionsNoeuds['monde_finale'];
    const yMax = posFinale ? posFinale.y - h / (ZOOM * 1.8) : cibleY + 800;

    cam.scrollMin = Math.min(-60, cibleY - 40);
    cam.scrollMax = Math.max(cibleY + 40, yMax);
    cam.y = cibleY;
    cam.cibleY = cibleY;
    cam.zoom = ZOOM;
    cam.cibleZoom = ZOOM;
    cam.initialise = true;

    logger.debug(`[carte] focus : ${idCible} y=${Math.round(cibleY)} zoom=${ZOOM}`);

    if (navCible) {
        const monde = SEQUENCE_HISTOIRE.find((m) => m.id === navCible);
        if (monde) {
            etatCarte.noeudSelectionne = navCible;
            traiterSelection({ id: navCible, monde }, false);
        }
    } else if (etatCarte.noeudSelectionne) {
        // Monde choisi avant la première image : le cadrage de départ ne doit pas l'effacer.
        degagerMondeChoisi(etatCarte, etatCarte.noeudSelectionne);
    }
}

/** Place du nom écrit sous un monde, au zoom de départ. */
const HAUTEUR_NOM_PX = 40;

/**
 * Amène à l'écran le monde choisi quand il en sort ou que le panneau de détails le couvrirait.
 * @param {{ camera: { cibleY: number, cibleZoom: number }, canvasCarte: HTMLCanvasElement | null, positionsNoeuds: Record<string, { x: number, y: number, rayon: number }> }} etatCarte
 * @param {string} idMonde
 */
export function degagerMondeChoisi(etatCarte, idMonde) {
    const { camera: cam, canvasCarte: canvas } = etatCarte;
    const pos = etatCarte.positionsNoeuds[idMonde];
    const panneau = document.getElementById('histoire-monde-details');
    if (!canvas || !pos || !panneau) return;

    // Téléphone couché : le panneau se range à côté du monde, pas dessous.
    panneau.classList.toggle('cote-gauche', pos.x > largeurCss(canvas) / 2);
    const aCote = window.matchMedia?.('(max-height: 480px) and (orientation: landscape)').matches;

    const h = hauteurCss(canvas);
    const haut = document.getElementById('histoire-map-header')?.offsetHeight ?? 0;
    const bas = aCote ? h : panneau.offsetTop;
    if (!(bas > haut)) return;

    const rayon = pos.rayon * cam.cibleZoom;
    const y = (pos.y - h / 2 - cam.cibleY) * cam.cibleZoom + h / 2;
    if (y - rayon >= haut && y + rayon + HAUTEUR_NOM_PX <= bas) return;

    const yVoulu = Math.max(haut + rayon, (haut + bas - HAUTEUR_NOM_PX) / 2);
    cam.cibleY = pos.y - h / 2 - (yVoulu - h / 2) / cam.cibleZoom;
}
