import { SEQUENCE_HISTOIRE } from '../histoire/histoire-donnees-exports.js';
import { BIOMES } from '../config/biomes.js';
import { obtenirEtatHistoire, mondePeutEtreJoue, obtenirEtatMonde } from './histoire-mondes.js';
import { dessinerRoboMiniature } from '../rendu/rendu-robo-mini.js';
import { dessinerIconePixel, iconesPixelChargees } from '../rendu/icones-pixel.js';
import { obtenirIdIconeMondeHistoire } from '../rendu/biome-icones-map.js';
import {
    _dessinerNoeudFantome,
    _dessinerPulseDisponible,
    _dessinerSurbrillanceNoeud,
    _dessinerCorpsNoeud,
    _dessinerIconeNoeud,
    _dessinerLabelNoeud,
} from './histoire-map-noeuds-dessin.js';

function dessinerNoeud(etatCarte, monde, pos, etatHist, timestamp) {
    const { ctxCarte, noeudSelectionne, noeudSurvole } = etatCarte;
    if (!ctxCarte) return;

    const { x, y, rayon } = pos;
    const etatMonde = obtenirEtatMonde(monde.id, etatHist);
    const estComplete = etatMonde === 'complete';
    const estDisponible = etatMonde === 'disponible';
    const estSelectionne = noeudSelectionne === monde.id;
    const estSurvole = noeudSurvole === monde.id;
    const biome = BIOMES[monde.biomeId] ?? BIOMES.classique;
    const couleur = estComplete || estDisponible ? biome.lueurCoul : '#1a1a2e';
    const pulse = 0.5 + 0.5 * Math.sin(timestamp / 900);

    ctxCarte.save();

    if (estDisponible && !estComplete) {
        _dessinerPulseDisponible(ctxCarte, x, y, rayon, couleur, pulse);
    }

    if (estSelectionne || estSurvole) {
        _dessinerSurbrillanceNoeud(ctxCarte, x, y, rayon);
    }

    _dessinerCorpsNoeud(ctxCarte, x, y, rayon, monde, couleur, estComplete, estDisponible);
    _dessinerIconeNoeud(ctxCarte, x, y, rayon, monde, biome, estComplete, estDisponible);
    _dessinerLabelNoeud(
        ctxCarte,
        etatCarte,
        monde,
        pos,
        rayon,
        couleur,
        estComplete,
        estDisponible
    );

    if (estDisponible && !estComplete) {
        dessinerRoboMiniature(ctxCarte, x, y - rayon - 10, timestamp);
    }

    ctxCarte.restore();
}

function dessinerNoeudCache(etatCarte, monde, pos, etatHist, timestamp) {
    const { ctxCarte, noeudSelectionne, noeudSurvole } = etatCarte;
    if (!ctxCarte) return;

    if (!mondePeutEtreJoue(monde.id, etatHist)) return;

    const { x, y, rayon } = pos;
    const t = timestamp / 600;
    const pulse = 0.5 + 0.5 * Math.sin(t);

    ctxCarte.save();
    ctxCarte.shadowColor = '#ffe600';
    ctxCarte.shadowBlur = 6 + pulse * 10;
    ctxCarte.strokeStyle = '#ffe600';
    ctxCarte.lineWidth = 1.5;
    ctxCarte.fillStyle = 'rgba(255,230,0,0.15)';
    ctxCarte.beginPath();
    ctxCarte.arc(x, y, rayon, 0, Math.PI * 2);
    ctxCarte.fill();
    ctxCarte.stroke();
    ctxCarte.shadowBlur = 0;

    const idIcone = obtenirIdIconeMondeHistoire(monde.id, monde.biomeId);
    const taillePixel = Math.max(1, Math.floor((rayon * 1.2) / 16));
    const taille = 16 * taillePixel;
    if (iconesPixelChargees()) {
        dessinerIconePixel(ctxCarte, idIcone, x - taille / 2, y - taille / 2, taillePixel, {
            accent: '#ffe600',
        });
    } else {
        ctxCarte.font = '12px serif';
        ctxCarte.textAlign = 'center';
        ctxCarte.textBaseline = 'middle';
        ctxCarte.fillStyle = '#ffe600';
        ctxCarte.fillText('✦', x, y);
    }

    if (noeudSelectionne === monde.id || noeudSurvole === monde.id) {
        ctxCarte.font = '600 12px Orbitron, sans-serif';
        ctxCarte.fillStyle = '#ffe600';
        ctxCarte.fillText(monde.nomAffiche, x, y + rayon + 11);
    }
    ctxCarte.restore();
}

export function dessinerTousLesNoeuds(etatCarte, timestamp) {
    const { positionsNoeuds, mondesVisibles, mondesFantomes } = etatCarte;
    const etatHist = obtenirEtatHistoire();
    const sequencePrincipale = SEQUENCE_HISTOIRE.filter((m) => !m.estCache);

    for (const monde of sequencePrincipale) {
        const pos = positionsNoeuds[monde.id];
        if (!pos) continue;

        if (!mondesVisibles.has(monde.id) && !mondesFantomes.has(monde.id)) continue;

        if (mondesFantomes.has(monde.id)) {
            _dessinerNoeudFantome(etatCarte, pos, timestamp);
        } else if (mondesVisibles.has(monde.id)) {
            dessinerNoeud(etatCarte, monde, pos, etatHist, timestamp);
        }
    }

    const caches = SEQUENCE_HISTOIRE.filter((m) => m.estCache);
    for (const monde of caches) {
        const pos = positionsNoeuds[monde.id];
        if (!pos) continue;
        if (mondesVisibles.has(monde.id)) {
            dessinerNoeudCache(etatCarte, monde, pos, etatHist, timestamp);
        }
    }
}
