/** Fond étoilé animé — carte mode Histoire. */
import { hauteurCss, largeurCss } from '../logique/canvas-net.js';
import { dessinerSprite } from '../rendu/sprites-cache.js';
import {
    obtenirCouchesFondHistoire,
    invaliderDonneesEtoilesHistoire,
} from './histoire-map-fond-donnees.js';
import { dessinerEtoileFond } from './histoire-map-fond-etoiles.js';

export { invaliderDonneesEtoilesHistoire };

function _dessinerNebuleuses(ctxCarte, nebuleuses, offsetNeb, h) {
    for (const neb of nebuleuses) {
        const ny = neb.y - offsetNeb;
        if (ny < -neb.ry || ny > h + neb.ry) continue;
        const cadre = { x: neb.x, y: ny, demiLargeur: neb.rx, demiHauteur: neb.ry };
        dessinerSprite(ctxCarte, `nebuleuse|${neb.c1}|${neb.c2}`, cadre, (c) => {
            c.scale(1, neb.ry / neb.rx);
            const grad = c.createRadialGradient(0, 0, 0, 0, 0, neb.rx);
            grad.addColorStop(0, neb.c1);
            grad.addColorStop(0.5, neb.c2);
            grad.addColorStop(1, 'transparent');
            c.fillStyle = grad;
            c.beginPath();
            c.arc(0, 0, neb.rx, 0, Math.PI * 2);
            c.fill();
        });
    }
}

function _dessinerPlanetes(ctxCarte, planetes, offsetPlan, h) {
    for (const plan of planetes) {
        const py = plan.y - offsetPlan;

        const demi = plan.r * 3.5;
        if (py < -demi || py > h + demi) continue;
        const cadre = { x: plan.x, y: py, demiLargeur: demi, demiHauteur: demi };
        dessinerSprite(ctxCarte, `planete|${plan.couleur}|${plan.halo}`, cadre, (c) => {
            const disque = (rayon, remplissage) => {
                c.fillStyle = remplissage;
                c.beginPath();
                c.arc(0, 0, rayon, 0, Math.PI * 2);
                c.fill();
            };
            const { r } = plan;
            const gradHalo = c.createRadialGradient(0, 0, r * 0.5, 0, 0, demi);
            gradHalo.addColorStop(0, plan.halo);
            gradHalo.addColorStop(1, 'transparent');
            disque(demi, gradHalo);
            const gradCorps = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
            gradCorps.addColorStop(0, plan.couleur + 'ff');
            gradCorps.addColorStop(0.6, plan.couleur + 'aa');
            gradCorps.addColorStop(1, plan.couleur + '44');
            disque(r, gradCorps);
        });
    }
}

function _dessinerConstellations(ctxCarte, constellations, offsetEt, h, t) {
    for (const constel of constellations) {
        let visible = false;
        const ptsEcran = constel.points.map((pt) => {
            const ey = pt.y - offsetEt;
            if (ey >= -40 && ey <= h + 40) visible = true;
            return { pt, ey };
        });
        if (!visible) continue;

        ctxCarte.save();
        ctxCarte.strokeStyle = 'rgba(255,255,255,0.09)';
        ctxCarte.lineWidth = 0.8;
        for (const [i, j] of constel.lignes) {
            const a = ptsEcran[i];
            const b = ptsEcran[j];
            if (!a || !b) continue;
            ctxCarte.beginPath();
            ctxCarte.moveTo(a.pt.x, a.ey);
            ctxCarte.lineTo(b.pt.x, b.ey);
            ctxCarte.stroke();
        }
        ctxCarte.restore();

        for (const { pt, ey } of ptsEcran) {
            dessinerEtoileFond(ctxCarte, pt, pt.x, ey, t);
        }
    }
}

export function dessinerEtoilesFond(etatCarte, timestamp) {
    const { canvasCarte, ctxCarte } = etatCarte;
    if (!canvasCarte || !ctxCarte) return;
    const h = hauteurCss(canvasCarte);
    const t = timestamp / 1000;
    const couches = obtenirCouchesFondHistoire(largeurCss(canvasCarte), h);
    const cameraY = etatCarte.camera?.y ?? 0;

    _dessinerNebuleuses(ctxCarte, couches.nebuleuses, cameraY * 0.15, h);
    _dessinerPlanetes(ctxCarte, couches.planetes, cameraY * 0.08, h);

    const offsetEt = cameraY * 0.05;
    for (const et of couches.etoiles) {
        const ey = et.y - offsetEt;
        if (ey < -20 || ey > h + 20) continue;
        dessinerEtoileFond(ctxCarte, et, et.x, ey, t);
    }
    _dessinerConstellations(ctxCarte, couches.constellations, offsetEt, h, t);
}
