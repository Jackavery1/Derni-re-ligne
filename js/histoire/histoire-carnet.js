/** Carnet de VERA : les pages trouvées et les signaux captés, à relire depuis la carte. */
import { t } from '../i18n/langue.js';
import { ECRANS } from '../ui/ecrans-config.js';
import { afficherEcranDiffere } from '../ui/navigation-actions.js';
import { chargerHistoireTextes } from '../io/charger-histoire-textes.js';
import { logger } from '../io/logger.js';
import { JOURNAUX_VERA, SEQUENCE_HISTOIRE } from './histoire-donnees-exports.js';
import { obtenirEtatHistoire } from './histoire-mondes.js';

/** @param {string} mondeId */
export const cleSignal = (mondeId) => mondeId.replace('monde_', 'apres_');

/** @param {any} etatHist @param {Record<string, any[]>} signaux */
function _pageSignaux(etatHist, signaux) {
    const captes = SEQUENCE_HISTOIRE.filter(
        ({ id }) =>
            signaux[cleSignal(id)] &&
            (etatHist.fragmentsVusIds?.includes(cleSignal(id)) ||
                etatHist.mondesCompletes.includes(id))
    );
    if (!captes.length) return [];
    return [
        {
            id: 'signaux',
            entete: t('RADIO'),
            titre: t('SIGNAUX CAPTÉS'),
            sousTitre: t('Ce que VERA disait pendant que vous jouiez'),
            texte: captes.flatMap(({ id, nomAffiche }) => [
                { personnage: 'systeme', texte: nomAffiche },
                ...signaux[cleSignal(id)].filter((l) => l.personnage !== 'systeme'),
            ]),
        },
    ];
}

/** @param {any} etatHist @param {Record<string, any[]>} signaux */
export function pagesCarnet(etatHist, signaux) {
    const pages = JOURNAUX_VERA.filter((j) => etatHist.journauxTrouves.includes(j.id));
    return [...pages, ..._pageSignaux(etatHist, signaux)];
}

export function carnetVide() {
    const { journauxTrouves, mondesCompletes, fragmentsVusIds } = obtenirEtatHistoire();
    return !journauxTrouves.length && !mondesCompletes.length && !fragmentsVusIds?.length;
}

async function _ouvrirPage(pages, index) {
    const { afficherJournalVera } = await import('./histoire-narratif.js');
    afficherJournalVera(
        {
            ...pages[index],
            navigation: {
                position: `${index + 1} / ${pages.length}`,
                avant: index > 0 ? () => _ouvrirPage(pages, index - 1) : null,
                apres: index < pages.length - 1 ? () => _ouvrirPage(pages, index + 1) : null,
            },
        },
        () => afficherEcranDiffere(ECRANS.HISTOIRE_MAP)
    );
}

/** Ouvre le carnet sur la dernière page trouvée. */
export async function ouvrirCarnet() {
    try {
        const textes = await chargerHistoireTextes();
        const etatHist = obtenirEtatHistoire();
        const pages = pagesCarnet(etatHist, textes.FRAGMENTS_VERA_SIGNAL ?? {});
        if (!pages.length) return;
        const derniere = pages.findIndex((p) => p.id === etatHist.journauxTrouves.at(-1));
        await _ouvrirPage(pages, Math.max(0, derniere));
    } catch (err) {
        logger.warn('[carnet] ouverture impossible :', err);
    }
}

export function initialiserBoutonCarnet() {
    const btn = document.getElementById('btn-histoire-carnet');
    if (!btn || btn.dataset.lie) return;
    btn.dataset.lie = '1';
    btn.addEventListener('click', () => void ouvrirCarnet());
}
