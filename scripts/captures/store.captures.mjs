/** Bannière de fiche store (1024 × 500) dans `store/`, faite avec l'écran titre du jeu. */
import { test } from '@playwright/test';
import sharp from 'sharp';
import { attendreApplicationPrete, preparerPageSansSw } from '../../e2e/helpers-page.mjs';

const ACCROCHES = {
    fr: 'Un petit robot. 17 mondes à réparer.',
    en: 'One small robot. 17 worlds to fix.',
};

const STYLE = `
    #ecran-titre { background: #08081a url(/assets/cutscenes/scene_fragmentation.png) center 58% / cover !important; }
    #canvas-menu-fond, .menu-contenu > :not(.menu-logo), #notif-codex, #notif-achievement { display: none !important; }
    .menu-contenu { position: absolute !important; inset: 0; display: flex; align-items: center; justify-content: center; padding: 0 !important; margin: 0 !important; max-width: none !important; width: 100% !important; }
    .menu-logo { transform: translateY(-46px) scale(1.6); }
    .banniere-accroche { position: fixed; left: 0; right: 0; bottom: 44px; text-align: center; z-index: 99999; font: 600 42px var(--font-ui); letter-spacing: 1px; color: #fff; text-shadow: 0 0 14px #000, 0 2px 4px #000; }
`;

// Le style de la bannière est ajouté à la volée, ce que la page refuse d'habitude.
test.use({ bypassCSP: true });

for (const [langue, accroche] of Object.entries(ACCROCHES)) {
    test(`bannière ${langue}`, async ({ page }) => {
        test.skip(test.info().project.name !== 'large', 'une seule taille');
        await page.setViewportSize({ width: 1434, height: 700 });
        await preparerPageSansSw(page);
        await page.goto('/');
        await attendreApplicationPrete(page);
        await page.addStyleTag({ content: STYLE });
        await page.evaluate((texte) => {
            const ligne = document.createElement('div');
            ligne.className = 'banniere-accroche';
            ligne.textContent = texte;
            document.body.append(ligne);
        }, accroche);
        await page.waitForTimeout(2500);
        // Le store demande exactement 1024 × 500 pixels ; sous 600 de haut, le jeu cache ROBO.
        await sharp(await page.screenshot())
            .resize(1024, 500, { fit: 'cover' })
            .jpeg({ quality: 92 })
            .toFile(`store/banniere-${langue}.jpg`);
    });
}
