import { t } from '../i18n/langue.js';
const DUREE_NOTIF_MS = 2400;
/** @type {ReturnType<typeof setTimeout> | undefined} */
let minuterieNotif;

/**
 * Annonce brève et immédiate (niveau, étape, relique, coop) : elle passe devant les autres.
 * @param {string} texte
 * @param {{ classe?: string, couleur?: string }} [options]
 */
export function afficherNotificationNiveau(texte, { classe = '', couleur = '' } = {}) {
    if (typeof document === 'undefined') return;
    const notif = document.getElementById('notif-niveau');
    if (!notif) return;

    notif.textContent = texte;
    notif.classList.toggle('notif-campagne', classe === 'notif-campagne');
    if (couleur) notif.style.setProperty('--annonce', couleur);
    else notif.style?.removeProperty('--annonce');
    notif.classList.remove('visible');
    void notif.offsetWidth;
    notif.classList.add('visible');
    clearTimeout(minuterieNotif);
    minuterieNotif = setTimeout(() => notif.classList.remove('visible'), DUREE_NOTIF_MS);
}

/** Bandeau court avant lancement du monde suivant en campagne. */
export function afficherNotificationTransitionCampagne(nomMonde) {
    afficherNotificationNiveau(t('▶ MONDE SUIVANT : {0}', nomMonde), { classe: 'notif-campagne' });
}
