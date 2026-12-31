import { traduireDom } from '../i18n/langue.js';
import {
    ECRANS_CHARGEMENT_IMMEDIAT,
    FRAGMENTS_ARCHI,
    FRAGMENTS_COOP,
    FRAGMENTS_PARTIE,
} from './ecrans-config.js';
import { logger } from '../io/logger.js';

/** URL absolue d'un fragment HTML, robuste au base href et aux sous-chemins PWA. */
export function urlFragmentEcran(nom) {
    return new URL(`html/${nom}.html`, document.baseURI).href;
}

let _parseur = null;
function obtenirParseur() {
    if (!_parseur) _parseur = new DOMParser();
    return _parseur;
}

const MAX_TENTATIVES = 3;
const DELAI_BASE_MS = 300;

/** @type {Set<string>} */
const fragmentsCharges = new Set();
/** @type {Map<string, Promise<void>>} */
const chargementsFragments = new Map();

/**
 * @param {string} url
 * @returns {Promise<Response>}
 */
export async function fetchAvecRetry(url) {
    /** @type {Error | undefined} */
    let derniereErreur;
    for (let tentative = 0; tentative < MAX_TENTATIVES; tentative++) {
        try {
            const reponse = await fetch(url);
            if (reponse.ok) return reponse;
            derniereErreur = new Error(`Échec chargement ${url} (${reponse.status})`);
        } catch (err) {
            derniereErreur = err instanceof Error ? err : new Error(String(err));
        }
        if (tentative < MAX_TENTATIVES - 1) {
            const delai = DELAI_BASE_MS * 2 ** tentative;
            logger.warn(
                `Retry chargement ${url} (${tentative + 2}/${MAX_TENTATIVES}) dans ${delai}ms`
            );
            await new Promise((resolve) => setTimeout(resolve, delai));
        }
    }
    throw derniereErreur ?? new Error(`Échec chargement ${url}`);
}

/**
 * @param {string} nom
 * @param {string} html
 */
function injecterFragment(nom, html) {
    const conteneur = document.getElementById('conteneur-ecrans');
    if (!conteneur) throw new Error('conteneur-ecrans introuvable');
    const doc = obtenirParseur().parseFromString(html, 'text/html');
    traduireDom(doc.body);
    conteneur.append(...doc.body.childNodes);
    fragmentsCharges.add(nom);
}

/**
 * @param {string} nom
 */
async function chargerUnFragment(nom) {
    if (fragmentsCharges.has(nom)) return;
    const reponse = await fetchAvecRetry(urlFragmentEcran(nom));
    injecterFragment(nom, await reponse.text());
}

/**
 * @param {string} nom
 */
export async function assurerFragmentEcran(nom) {
    if (fragmentsCharges.has(nom)) return;
    // Deux demandes en même temps ne doivent pas ajouter l'écran deux fois dans la page.
    let chargement = chargementsFragments.get(nom);
    if (!chargement) {
        chargement = chargerUnFragment(nom).finally(() => chargementsFragments.delete(nom));
        chargementsFragments.set(nom, chargement);
    }
    await chargement;
}

/**
 * @param {string[]} noms
 */
export async function assurerFragmentsEcran(noms) {
    await Promise.all(noms.map((nom) => assurerFragmentEcran(nom)));
}

export async function assurerFragmentsCoop() {
    await assurerFragmentsEcran(FRAGMENTS_COOP);
    document.dispatchEvent(new CustomEvent('neo:fragments-injectes'));
}

export async function assurerFragmentsArchi() {
    await assurerFragmentsEcran(FRAGMENTS_ARCHI);
    document.dispatchEvent(new CustomEvent('neo:fragments-injectes'));
}

export async function assurerFragmentsPartie() {
    await assurerFragmentsEcran(FRAGMENTS_PARTIE);
    document.dispatchEvent(new CustomEvent('neo:fragments-injectes'));
}

export async function chargerEcrans() {
    const conteneur = document.getElementById('conteneur-ecrans');
    if (!conteneur) throw new Error('conteneur-ecrans introuvable');

    conteneur.replaceChildren();
    fragmentsCharges.clear();

    await Promise.all(ECRANS_CHARGEMENT_IMMEDIAT.map((nom) => chargerUnFragment(nom)));
}
