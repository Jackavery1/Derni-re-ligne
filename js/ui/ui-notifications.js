import { t } from '../i18n/langue.js';
const DUREE_NOTIF_MS = 2400;
/** @type {ReturnType<typeof setTimeout> | undefined} */
let minuterieNotif;

/**
 * Affiche une notification temporaire dans #notif-niveau (solo, coop, synchro).
 * @param {string} texte
 * @param {{ classesAjouter?: string[], classesRetirer?: string[] }} [options]
 */
export function afficherNotificationNiveau(texte, options = {}) {
    if (typeof document === 'undefined') return;
    const notif = document.getElementById('notif-niveau');
    if (!notif) return;

    notif.textContent = texte;
    if (options.classesRetirer?.length) {
        for (const cls of options.classesRetirer) notif.classList.remove(cls);
    }
    if (options.classesAjouter?.length) {
        for (const cls of options.classesAjouter) notif.classList.add(cls);
    }
    notif.classList.remove('visible');
    void notif.offsetWidth;
    notif.classList.add('visible');
    clearTimeout(minuterieNotif);
    minuterieNotif = setTimeout(() => notif.classList.remove('visible'), DUREE_NOTIF_MS);
}

/** Bandeau court avant lancement du monde suivant en campagne. */
export function afficherNotificationTransitionCampagne(nomMonde) {
    afficherNotificationNiveau(t('▶ MONDE SUIVANT : {0}', nomMonde), {
        classesAjouter: ['notif-campagne'],
        classesRetirer: ['notif-synchro', 'notif-niveau-vert'],
    });
}
