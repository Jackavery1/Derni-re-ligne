import { mettreEnPageNom, TAILLE_NOM } from '../logique/constellation-zone.js';
import { rendreLisible } from '../logique/couleurs-lisibles.js';
import { eclaircir, assombrir } from './rendu-blocs-utils.js';
import { dessinerSprite } from './sprites-cache.js';
import { rendreIconeSurCanvas } from './icones-pixel.js';
import { obtenirIdIconeBiome } from './biome-icones-map.js';
export { NOMS_MONDES_REQUIS } from '../config/constellation-donnees.js';

export const FONDS_BIOME = {
    classique: ['#030412', '#010208'],
    lave: ['#0f0300', '#060100'],
    ocean: ['#000812', '#000306'],
    foret: ['#020a02', '#010401'],
    glace: ['#030810', '#010406'],
    desert: ['#0c0800', '#060300'],
    cyber: ['#0a000f', '#040006'],
    fuochi: ['#06040a', '#020108'],
    cosmos: ['#040010', '#010006'],
    rouille: ['#120804', '#060302'],
    eclipse: ['#0c0a00', '#060500'],
    vide: ['#08060a', '#000000'],
    miroir: ['#100804', '#060402'],
    trame: ['#080010', '#030006'],
    paradoxe: ['#020002', '#000000'],
};

export function dessinerFondBiome(ctx, w, h, biomeId) {
    const [coulFond1, coulFond2] = FONDS_BIOME[biomeId] ?? FONDS_BIOME.classique;
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75);
    grad.addColorStop(0, coulFond1);
    grad.addColorStop(0.6, coulFond2);
    grad.addColorStop(1, '#000002');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
}

/** @type {Map<string, HTMLCanvasElement>} */
const cacheFondsConstellation = new Map();

function creerSurfaceFond(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
}

/** Fond radial constellation mis en cache (invalide au resize ou changement de biome). */
export function dessinerFondBiomeConstellationCache(ctx, w, h, biomeId) {
    const cle = `${w}x${h}x${biomeId}`;
    let surface = cacheFondsConstellation.get(cle);
    if (!surface) {
        surface = creerSurfaceFond(w, h);
        const ctxCache = surface.getContext('2d');
        if (ctxCache) dessinerFondBiome(ctxCache, w, h, biomeId);
        cacheFondsConstellation.set(cle, surface);
    }
    // Dégradé doux : l'agrandir sans lissage ne se voit pas et coûte bien moins.
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(surface, 0, 0);
    ctx.imageSmoothingEnabled = true;
}

/** @type {Map<string, HTMLCanvasElement>} */
const cacheIconesNoeud = new Map();

/** Assez grand pour rester net sur un écran dense, quel que soit le rayon du monde. */
const TAILLE_SOURCE_ICONE = 128;

/** @param {string} biomeId */
function obtenirCanvasIconeNoeud(biomeId) {
    const existant = cacheIconesNoeud.get(biomeId);
    if (existant) return existant;
    const canvas = document.createElement('canvas');
    canvas.width = TAILLE_SOURCE_ICONE;
    canvas.height = TAILLE_SOURCE_ICONE;
    rendreIconeSurCanvas(canvas, obtenirIdIconeBiome(biomeId));
    cacheIconesNoeud.set(biomeId, canvas);
    return canvas;
}

function dessinerIconeNoeud(ctx, noeud, rayon) {
    const taille = Math.max(20, Math.floor(rayon * 1.3));
    const icone = obtenirCanvasIconeNoeud(noeud.id);
    ctx.drawImage(icone, noeud.x - taille / 2, noeud.y - taille / 2, taille, taille);
}

function remplirDisque(ctx, rayon, remplissage) {
    ctx.fillStyle = remplissage;
    ctx.beginPath();
    ctx.arc(0, 0, rayon, 0, Math.PI * 2);
    ctx.fill();
}

/** @param {number} haut distance entre le centre du monde et la première ligne */
function dessinerNom(ctx, noeud, haut, couleur) {
    const { nom } = noeud.biome;
    const demiHauteur = 20;
    dessinerSprite(
        ctx,
        `nom-monde|${nom}|${couleur}|${Math.round(noeud.largeurNom)}`,
        { x: noeud.x, y: noeud.y + haut + demiHauteur - 7, demiLargeur: 100, demiHauteur },
        (c) => {
            const police = (taille) => `600 ${taille}px Orbitron, sans-serif`;
            c.font = police(TAILLE_NOM);
            const { lignes, taille } = mettreEnPageNom(
                nom,
                noeud.largeurNom,
                (texte) => c.measureText(texte).width
            );
            c.font = police(taille);
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = couleur;
            lignes.forEach((ligne, i) => c.fillText(ligne, 0, 7 - demiHauteur + i * 14));
        }
    );
}

function dessinerNoeudVerrouille(ctx, noeud, rayon) {
    const demi = Math.ceil(rayon * 1.8);
    dessinerSprite(
        ctx,
        `monde-verrouille|${rayon}`,
        { x: noeud.x, y: noeud.y, demiLargeur: demi, demiHauteur: demi },
        (c) => {
            const gradLock = c.createRadialGradient(0, 0, 0, 0, 0, rayon * 1.8);
            gradLock.addColorStop(0, 'rgba(10,5,20,0.8)');
            gradLock.addColorStop(1, 'rgba(5,5,10,0.4)');
            remplirDisque(c, rayon * 1.8, gradLock);
            remplirDisque(c, rayon, 'rgba(30,20,50,0.9)');
        }
    );
    ctx.save();
    ctx.globalAlpha = 0.55;
    dessinerIconeNoeud(ctx, noeud, rayon * 0.85);
    ctx.globalAlpha = 1;
    ctx.restore();
    if (noeud.nomVisible) dessinerNom(ctx, noeud, rayon + 13, 'rgba(170,160,195,0.85)');
}

/** Halo, anneau et sphère lumineuse : tout ce qui ne bouge pas dans un monde ouvert. */
function dessinerSphereNoeud(ctx, noeud, rayon, couleur, sansLueur) {
    const demi = Math.ceil(rayon * 2.2) + 4;
    dessinerSprite(
        ctx,
        `monde|${couleur}|${rayon}|${sansLueur}`,
        { x: noeud.x, y: noeud.y, demiLargeur: demi, demiHauteur: demi },
        (c, densite) => {
            const gradHalo = c.createRadialGradient(0, 0, 0, 0, 0, rayon * 2.2);
            gradHalo.addColorStop(0, couleur + '18');
            gradHalo.addColorStop(1, 'transparent');
            remplirDisque(c, rayon * 2.2, gradHalo);

            c.strokeStyle = couleur + '55';
            c.lineWidth = 1;
            c.beginPath();
            c.arc(0, 0, rayon + 4, 0, Math.PI * 2);
            c.stroke();

            const grad = c.createRadialGradient(-rayon * 0.2, -rayon * 0.2, 0, 0, 0, rayon);
            grad.addColorStop(0, eclaircir(rendreLisible(couleur), 1.35));
            grad.addColorStop(0.55, couleur);
            grad.addColorStop(1, assombrir(couleur, 0.45));
            c.shadowColor = couleur;
            c.shadowBlur = sansLueur ? 0 : 12 * densite;
            remplirDisque(c, rayon, grad);
        }
    );
}

/** Relie les mondes dans l'ordre : le chemin que ROBO suit dans l'histoire. */
export function dessinerLignesConstellation(ctx, noeuds) {
    ctx.lineWidth = 1;
    for (let i = 1; i < noeuds.length; i++) {
        const a = noeuds[i - 1];
        const b = noeuds[i];
        const debloque = !a.verrouille && !b.verrouille;
        ctx.strokeStyle = debloque ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
    }
}

export function dessinerNoeudBiome(ctx, noeud, timestamp, biomeHover, biomeChoisi) {
    const t = timestamp / 1000;
    noeud.pulsation += noeud.vitessePuls;
    const pulse = Math.sin(noeud.pulsation);
    const couleur = noeud.biome.lueurCoul;
    const estHover = biomeHover === noeud.id;
    const estChoisi = biomeChoisi === noeud.id;
    const rayon = noeud.verrouille ? noeud.rayon * 0.72 : noeud.rayon;

    if (noeud.flashRejet && timestamp - noeud.flashRejet < 400) {
        ctx.save();
        ctx.fillStyle = 'rgba(255,40,40,0.35)';
        ctx.beginPath();
        ctx.arc(noeud.x, noeud.y, rayon + 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    if (noeud.verrouille) {
        dessinerNoeudVerrouille(ctx, noeud, rayon);
        return;
    }

    ctx.save();

    if (estChoisi) {
        ctx.shadowColor = couleur;
        ctx.shadowBlur = 35;
        ctx.strokeStyle = couleur;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(noeud.x, noeud.y, rayon + 10, 0, Math.PI * 2);
        ctx.stroke();
    }

    if (estHover) {
        ctx.shadowColor = couleur;
        ctx.shadowBlur = 25;
        ctx.save();
        ctx.translate(noeud.x, noeud.y);
        ctx.rotate(t * 1.2);
        ctx.strokeStyle = couleur;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, rayon + 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    ctx.strokeStyle = couleur + '33';
    ctx.lineWidth = 1;
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(noeud.x, noeud.y, rayon + 8 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();

    dessinerSphereNoeud(ctx, noeud, rayon, couleur, estHover || estChoisi);
    dessinerIconeNoeud(ctx, noeud, rayon);
    if (noeud.nomVisible || estChoisi || estHover) {
        // L'anneau du monde choisi passe plus bas que les autres : le nom lui laisse la place.
        const haut = rayon + (estChoisi ? 20 : 14);
        dessinerNom(ctx, noeud, haut, eclaircir(rendreLisible(couleur), 1.35));
    }

    ctx.restore();
}
