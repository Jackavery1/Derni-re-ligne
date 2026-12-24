import { t } from '../i18n/langue.js';
import { BIOMES } from '../config/biomes.js';
import { RELIQUES } from '../config/contenu-jeu.js';
import { INFOBULLES_MODES_JEU } from '../config/contenu-jeu.js';
import { obtenirInfobulleAttaqueBoss } from '../histoire/histoire-map-briefings-boss.js';
import { lireStockage, ecrireStockage } from '../io/progression.js';
import { activerFocusTrap, estFocusable } from './focus-trap.js';

const CLE_STOCKAGE = 'derniereLigne_infobullesBiome';

/** @returns {Record<string, { vivant?: boolean, meteo?: boolean, relique?: boolean }>} */
function lireVu() {
    try {
        const raw = lireStockage(CLE_STOCKAGE, '{}');
        return JSON.parse(raw) || {};
    } catch {
        return {};
    }
}

function persisterVu(vu) {
    ecrireStockage(CLE_STOCKAGE, JSON.stringify(vu));
}

/** @param {string} biomeId @param {'vivant' | 'meteo' | 'relique'} type */
function dejaVu(biomeId, type) {
    return lireVu()[biomeId]?.[type] === true;
}

/** @param {string} biomeId @param {'vivant' | 'meteo' | 'relique'} type */
function marquerVu(biomeId, type) {
    const vu = lireVu();
    if (!vu[biomeId]) vu[biomeId] = {};
    vu[biomeId][type] = true;
    persisterVu(vu);
}

/** @type {ReturnType<typeof setTimeout> | null} */
let _timerInfobulle = null;

/** @type {(() => void) | null} */
let _retirerFocusTrapInfobulle = null;

/** @type {(() => void) | null} */
let _retirerEchapInfobulle = null;

export function fermerInfobulleContexte() {
    const overlay = document.getElementById('overlay-infobulle-contexte');
    if (!overlay) return;
    overlay.classList.add('element-masque');
    overlay.setAttribute('aria-hidden', 'true');
    clearTimeout(_timerInfobulle ?? undefined);
    _timerInfobulle = null;
    _retirerEchapInfobulle?.();
    _retirerEchapInfobulle = null;
    _retirerFocusTrapInfobulle?.();
    _retirerFocusTrapInfobulle = null;
}

/** @param {{ titre: string, texte: string }} contenu @returns {boolean} */
function afficherInfobulle(contenu) {
    if (typeof document === 'undefined') return false;
    if (window.__NEO_SILENT_NOTIFS__) return false;
    const overlay = document.getElementById('overlay-infobulle-contexte');
    if (!overlay) return false;

    fermerInfobulleContexte();

    const titre = document.getElementById('infobulle-contexte-titre');
    const texte = document.getElementById('infobulle-contexte-texte');
    const btn = document.getElementById('btn-infobulle-contexte-fermer');
    if (titre) titre.textContent = contenu.titre;
    if (texte) texte.textContent = contenu.texte;

    overlay.classList.remove('element-masque');
    overlay.setAttribute('aria-hidden', 'false');
    if (btn) btn.onclick = fermerInfobulleContexte;

    /** @param {KeyboardEvent} e */
    const surEchap = (e) => {
        if (e.key === 'Escape') fermerInfobulleContexte();
    };
    overlay.addEventListener('keydown', surEchap);
    _retirerEchapInfobulle = () => overlay.removeEventListener('keydown', surEchap);

    // En partie, l'infobulle reste dans le rail des notifications et ne capture pas le clavier.
    const enPartie = document.body?.classList?.contains?.('partie-active') === true;
    if (!enPartie && estFocusable(btn)) {
        _retirerFocusTrapInfobulle = activerFocusTrap(overlay, {
            elements: [/** @type {HTMLElement} */ (btn)],
            focusInitial: /** @type {HTMLElement} */ (btn),
        });
    }

    _timerInfobulle = setTimeout(fermerInfobulleContexte, 12000);
    return true;
}

/**
 * @param {string} biomeId
 * @param {{ nom?: string, description?: string, icone?: string }} config
 */
export function proposerInfobulleVivant(biomeId, config) {
    if (!biomeId || dejaVu(biomeId, 'vivant')) return;
    marquerVu(biomeId, 'vivant');
    const biome = BIOMES[biomeId]?.nom ?? biomeId.toUpperCase();
    afficherInfobulle({
        titre: `${config.icone ?? '⚡'} ${config.nom ?? t('PLATEAU VIVANT')} — ${biome}`,
        texte:
            config.description ??
            t('Ce monde est vivant : une alerte prévient avant chaque effet.'),
    });
}

/**
 * @param {string} biomeId
 * @param {{ nom?: string, description?: string, icone?: string }} evenement
 */
export function proposerInfobulleMeteo(biomeId, evenement) {
    if (!biomeId || dejaVu(biomeId, 'meteo')) return;
    marquerVu(biomeId, 'meteo');
    const biome = BIOMES[biomeId]?.nom ?? biomeId.toUpperCase();
    afficherInfobulle({
        titre: `${evenement.icone ?? '🌦'} ${evenement.nom ?? t('MÉTÉO')} — ${biome}`,
        texte:
            evenement.description ??
            t('La météo modifie temporairement les règles : adaptez votre stratégie.'),
    });
}

/** @param {string} biomeId @param {{ nom?: string, description?: string, icone?: string }} relique */
export function proposerInfobulleRelique(biomeId, relique) {
    if (!biomeId || dejaVu(biomeId, 'relique')) return;
    marquerVu(biomeId, 'relique');
    const biome = BIOMES[biomeId]?.nom ?? biomeId.toUpperCase();
    const data = relique ?? RELIQUES[biomeId];
    if (!data) return;
    afficherInfobulle({
        titre: `${data.icone ?? '✦'} ${data.nom ?? t('RELIQUE')} — ${biome}`,
        texte:
            data.description ??
            t('Une pièce spéciale, propre à ce monde. Il en tombe une toutes les 15 à 20 pièces.'),
    });
}

const CLE_ORACLE_COOP = 'derniereLigne_infobulleOracleCoop';
const CLE_MODES_JEU = 'derniereLigne_infobullesModesJeu';
const CLE_ATTAQUES_BOSS = 'derniereLigne_infobullesBoss';

/** @param {'sansFin' | 'sprint' | 'oracle' | 'coop' | 'defiJour'} modeId */
export function proposerInfobulleModeJeu(modeId) {
    if (typeof window !== 'undefined' && window.__NEO_SILENT_NOTIFS__) return;
    const contenu = INFOBULLES_MODES_JEU[modeId];
    if (!contenu) return;

    let vu = {};
    try {
        vu = JSON.parse(lireStockage(CLE_MODES_JEU, '{}')) || {};
    } catch {
        vu = {};
    }
    if (vu[modeId]) return;
    if (!afficherInfobulle(contenu)) return;
    vu[modeId] = true;
    ecrireStockage(CLE_MODES_JEU, JSON.stringify(vu));
}

export function proposerInfobulleOracleCoopExclusif() {
    if (typeof window !== 'undefined' && window.__NEO_SILENT_NOTIFS__) return;
    if (lireStockage(CLE_ORACLE_COOP, '0') === '1') return;
    const wrapOracle = document.getElementById('toggle-oracle-wrap');
    if (!wrapOracle?.classList.contains('mode-debloque')) return;
    if (
        !afficherInfobulle({
            titre: t('ORACLE ET COOP'),
            texte:
                t("L'Oracle (solo) et le mode Coop ne peuvent pas être actifs en même temps. ") +
                t('Choisissez l’un des deux avant de lancer la partie.'),
        })
    ) {
        return;
    }
    ecrireStockage(CLE_ORACLE_COOP, '1');
}

/** @param {string} typeAttaque */
export function proposerInfobulleAttaqueBoss(typeAttaque) {
    if (typeof window !== 'undefined' && window.__NEO_SILENT_NOTIFS__) return;
    const contenu = obtenirInfobulleAttaqueBoss(typeAttaque);
    if (!contenu) return;

    let vu = {};
    try {
        vu = JSON.parse(lireStockage(CLE_ATTAQUES_BOSS, '{}')) || {};
    } catch {
        vu = {};
    }
    if (vu[typeAttaque]) return;
    if (!afficherInfobulle(contenu)) return;
    vu[typeAttaque] = true;
    ecrireStockage(CLE_ATTAQUES_BOSS, JSON.stringify(vu));
}

export function _reinitialiserInfobullesContexte() {
    ecrireStockage(CLE_STOCKAGE, '{}');
    ecrireStockage(CLE_ORACLE_COOP, '0');
    ecrireStockage(CLE_MODES_JEU, '{}');
    ecrireStockage(CLE_ATTAQUES_BOSS, '{}');
}
