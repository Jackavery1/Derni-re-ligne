import { logger } from '../io/logger.js';
import { traduireDonnees } from '../i18n/langue.js';
import { ACHIEVEMENTS_HISTOIRE, chargerAchievementsHistoire } from './achievements-histoire.js';
import { ACHIEVEMENTS_CONDITIONS } from './achievements-conditions-core.js';

export const ACHIEVEMENTS = {};

/** @type {Promise<void> | null} */
let _chargePromise = null;

export function achievementsDonneesChargees() {
    return Object.keys(ACHIEVEMENTS).length > 0;
}

/** @returns {Promise<void>} */
export async function chargerAchievementsDonnees() {
    if (achievementsDonneesChargees()) return;
    if (_chargePromise) return _chargePromise;
    _chargePromise = fetch('./data/achievements-core.json')
        .then((reponse) => {
            if (!reponse.ok) throw new Error(`achievements-core.json : ${reponse.status}`);
            return reponse.json();
        })
        .then(traduireDonnees)
        .then(async (meta) => {
            await chargerAchievementsHistoire();
            // Tout d'un coup : une liste à moitié remplie faisait échouer le bilan du monde.
            const socle = Object.entries(meta).map(([id, ach]) => [
                id,
                { ...ach, condition: ACHIEVEMENTS_CONDITIONS[id] },
            ]);
            Object.assign(ACHIEVEMENTS, Object.fromEntries(socle), ACHIEVEMENTS_HISTOIRE);
        })
        .catch((err) => {
            // Réseau coupé : on réessaiera à la prochaine vérification.
            _chargePromise = null;
            logger.warn('Succès indisponibles :', err);
        });
    return _chargePromise;
}
