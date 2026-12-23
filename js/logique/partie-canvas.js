import { logger, afficherErreurUtilisateur } from '../io/logger.js';
import { obtenirCanvas } from './dom-utils.js';
import { etat, definirRefsCanvas } from '../etat/store-jeu.js';
import {
    deplacerGauche,
    deplacerDroite,
    deplacerBas,
    chuteRapide,
    tourner,
} from './logique-partie.js';
import { definirActionsGestes, attacherGestesPlateau } from './gestes-plateau.js';
import { attacherBoutonsTactiles } from './input-jeu.js';
import { vibrerRotation, vibrerChuteRapide } from '../audio/haptique.js';

export function initialiserCanvas() {
    const cp = obtenirCanvas('canvas-plateau');
    const cprev = obtenirCanvas('canvas-preview');
    const cres = obtenirCanvas('canvas-reserve');
    if (!cp || !cprev || !cres) {
        return false;
    }
    definirRefsCanvas({
        canvasPlateau: cp,
        ctx: cp.getContext('2d', { alpha: false }),
        canvasPreview: cprev,
        ctxPreview: cprev.getContext('2d'),
        canvasReserve: cres,
        ctxReserve: cres.getContext('2d'),
    });

    if (!cp.dataset.evenementsOk) {
        cp.dataset.evenementsOk = '1';
        definirActionsGestes('solo', {
            gauche: deplacerGauche,
            droite: deplacerDroite,
            bas: deplacerBas,
            chute: () => {
                vibrerChuteRapide();
                chuteRapide();
            },
            tourner: () => {
                if (etat.pieceActuelle?.reliqueForme) return;
                vibrerRotation();
                tourner(1);
            },
        });
        attacherGestesPlateau(cp);
    }
    return true;
}

let _canvasPartiePret = false;

/** Initialise les canvas solo une fois les fragments partie injectés. */
export function assurerCanvasPartie() {
    if (_canvasPartiePret) return true;
    if (!initialiserCanvas()) {
        logger.error('Canvas introuvable dans le DOM');
        afficherErreurUtilisateur(
            'Impossible de charger le jeu — canvas manquant. Rechargez la page.'
        );
        return false;
    }
    attacherBoutonsTactiles();
    _canvasPartiePret = true;
    return true;
}
