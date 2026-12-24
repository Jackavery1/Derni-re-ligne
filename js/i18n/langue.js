/**
 * Français et anglais. Le texte français sert de clé : sans traduction, il s'affiche tel quel.
 * Le dictionnaire se charge pendant l'import, donc `t` marche aussi dans les constantes de module.
 */
const CLE_LANGUE = 'derniereLigne_langue';
const LANGUES = ['fr', 'en'];

/** @type {Record<string, string>} */
const dictionnaire = {};
/** @type {Map<string, Promise<void>>} */
const chargements = new Map();

/** Choix du joueur, sinon français dès que le navigateur le propose, sinon anglais. */
function detecterLangue() {
    // Les scripts de génération importent aussi les textes, sans navigateur.
    if (typeof document === 'undefined') return 'fr';
    try {
        const choix = localStorage.getItem(CLE_LANGUE);
        if (choix && LANGUES.includes(choix)) return choix;
    } catch {
        // Stockage bloqué : on suit le navigateur.
    }
    const navigateur = globalThis.navigator?.languages ?? [];
    return !navigateur.length || navigateur.some((l) => l.startsWith('fr')) ? 'fr' : 'en';
}

export const langue = detecterLangue();
export const enAnglais = langue === 'en';

/** Pour `toLocaleString` : séparateurs de milliers et dates. */
export const LOCALE = enAnglais ? 'en-GB' : 'fr-FR';

/** « SON : OUI », espaces insécables : la réponse ne part pas seule à la ligne. */
export const DEUX_POINTS = enAnglais ? ':\u00a0' : '\u00a0:\u00a0';

/** Mémorise la langue puis recharge : les textes déjà affichés sont trop nombreux pour être refaits. */
export function changerLangue() {
    localStorage.setItem(CLE_LANGUE, enAnglais ? 'fr' : 'en');
    location.reload();
}

/**
 * @param {string} nom fichier de `data/langues/en/`, sans extension
 * @returns {Promise<void>}
 */
export function chargerDictionnaire(nom) {
    if (!enAnglais) return Promise.resolve();
    let chargement = chargements.get(nom);
    if (!chargement) {
        chargement = fetch(`./data/langues/en/${nom}.json`)
            .then((reponse) => (reponse.ok ? reponse.json() : {}))
            .catch(() => ({}))
            .then((textes) => void Object.assign(dictionnaire, textes));
        chargements.set(nom, chargement);
    }
    return chargement;
}

/**
 * Traduit un texte ; `{0}`, `{1}`… reçoivent les valeurs dans l'ordre.
 * @param {string} texte
 * @param {...unknown} valeurs
 */
export function t(texte, ...valeurs) {
    const traduit = dictionnaire[texte] ?? texte;
    if (!valeurs.length) return traduit;
    return traduit.replace(/\{(\d)\}/g, (_, rang) => String(valeurs[Number(rang)]));
}

/** `monde_lave`, `mondes` : valeur technique d'un JSON, à ne jamais traduire. */
export const IDENTIFIANT = /^[a-z0-9_]+$/;

/**
 * Traduit tous les textes d'un JSON de données, sauf les identifiants.
 * @template T
 * @param {T} donnees
 * @returns {T}
 */
export function traduireDonnees(donnees) {
    if (!enAnglais) return donnees;
    if (typeof donnees === 'string') {
        return IDENTIFIANT.test(donnees) ? donnees : /** @type {any} */ (t(donnees));
    }
    if (Array.isArray(donnees)) return /** @type {any} */ (donnees.map(traduireDonnees));
    if (donnees && typeof donnees === 'object') {
        return /** @type {any} */ (
            Object.fromEntries(
                Object.entries(donnees).map(([cle, valeur]) => [cle, traduireDonnees(valeur)])
            )
        );
    }
    return donnees;
}

export const ATTRIBUTS_TRADUITS = ['aria-label', 'title', 'alt', 'placeholder'];

/** @param {string} texte */
export const normaliserTexteHtml = (texte) => texte.replace(/\s+/g, ' ').trim();

/** @param {ParentNode & Node} racine */
export function traduireDom(racine) {
    if (!enAnglais) return;
    const textes = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    while (textes.nextNode()) {
        const noeud = /** @type {Text} */ (textes.currentNode);
        const cle = normaliserTexteHtml(noeud.data);
        const traduit = cle && dictionnaire[cle];
        // Fonction de remplacement : un « $ » dans la traduction resterait un « $ ».
        if (traduit) noeud.data = noeud.data.replace(/\S(?:.*\S)?/s, () => traduit);
    }
    for (const attribut of ATTRIBUTS_TRADUITS) {
        for (const element of racine.querySelectorAll(`[${attribut}]`)) {
            element.setAttribute(attribut, t(element.getAttribute(attribut) ?? ''));
        }
    }
}

if (enAnglais) {
    document.documentElement.lang = 'en';
    await chargerDictionnaire('interface');
}
