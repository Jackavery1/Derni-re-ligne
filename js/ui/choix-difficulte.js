/** Dialogue de choix du mode de difficulté (nouvelle partie et carte des mondes). */
import {
    MODES_DIFFICULTE,
    ORDRE_MODES_DIFFICULTE,
    definirModeDifficulte,
    modeDifficulte,
} from '../logique/mode-difficulte.js';
import { assurerFragmentEcran } from './charger-ecrans.js';
import { activerFocusTrap } from './focus-trap.js';

/** @param {string} id */
function _creerBoutonMode(id) {
    const mode = MODES_DIFFICULTE[id];
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'choix-difficulte';
    bouton.dataset.mode = id;
    bouton.setAttribute('aria-pressed', String(id === modeDifficulte().id));
    const nom = document.createElement('span');
    nom.className = 'choix-difficulte-nom';
    nom.textContent = mode.nom;
    const texte = document.createElement('span');
    texte.className = 'choix-difficulte-texte';
    texte.textContent = mode.description;
    bouton.append(nom, texte);
    return bouton;
}

/** @returns {Promise<string | null>} le mode choisi, ou null si le joueur annule */
export async function demanderChoixDifficulte() {
    await assurerFragmentEcran('overlays');
    const dialog = document.getElementById('dialog-difficulte');
    const liste = document.getElementById('dialog-difficulte-choix');
    const btnAnnuler = document.getElementById('btn-annuler-difficulte');
    if (!dialog || !liste || !btnAnnuler) return modeDifficulte().id;

    const boutons = ORDRE_MODES_DIFFICULTE.map(_creerBoutonMode);
    liste.replaceChildren(...boutons);

    return new Promise((resolve) => {
        /** @param {string | null} choix */
        const fermer = (choix) => {
            if (choix) definirModeDifficulte(choix);
            dialog.classList.add('element-masque');
            dialog.setAttribute('aria-hidden', 'true');
            btnAnnuler.removeEventListener('click', annuler);
            document.removeEventListener('keydown', surTouche, true);
            retirerFocusTrap();
            resolve(choix);
        };
        const annuler = () => fermer(null);
        /** @param {KeyboardEvent} e */
        const surTouche = (e) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                annuler();
                return;
            }
            const pas = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
            const index = boutons.indexOf(/** @type {any} */ (document.activeElement));
            if (!pas || index < 0) return;
            e.preventDefault();
            boutons[(index + pas + boutons.length) % boutons.length].focus();
        };

        for (const bouton of boutons) {
            bouton.addEventListener('click', () => fermer(bouton.dataset.mode ?? null));
        }
        btnAnnuler.addEventListener('click', annuler);
        document.addEventListener('keydown', surTouche, true);
        dialog.classList.remove('element-masque');
        dialog.setAttribute('aria-hidden', 'false');
        const retirerFocusTrap = activerFocusTrap(dialog, {
            elements: [...boutons, btnAnnuler],
            focusInitial: boutons.find((b) => b.getAttribute('aria-pressed') === 'true'),
        });
    });
}
