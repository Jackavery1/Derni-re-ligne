const JOURNAL_ERREURS_CLE = 'derniereLigne_journalErreurs';
const JOURNAL_ERREURS_MAX = 10;

function genererSessionId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export const sessionId =
    typeof sessionStorage !== 'undefined'
        ? (sessionStorage.getItem('derniereLigne_sessionId') ??
          (() => {
              const id = genererSessionId();
              sessionStorage.setItem('derniereLigne_sessionId', id);
              return id;
          })())
        : genererSessionId();

function modeDebugActif() {
    const meta = /** @type {ImportMeta & { env?: { DEV?: boolean } }} */ (import.meta);
    if (typeof import.meta !== 'undefined' && meta.env?.DEV) return true;
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('debug');
}

const DEBUG = typeof __NEO_PROD__ === 'undefined' ? modeDebugActif() : false;

function obtenirContexteLog() {
    if (typeof document === 'undefined') return '';
    const ecran = document.querySelector?.('.ecran.actif')?.id;
    return ecran ? `[${ecran}]` : '';
}

function formaterArgs(args) {
    const ctx = obtenirContexteLog();
    const prefixe = ctx ? [sessionId, ctx] : [sessionId];
    return [...prefixe, ...args];
}

function serialiserErreur(valeur) {
    if (valeur instanceof Error) {
        return {
            message: valeur.message,
            stack: valeur.stack,
            name: valeur.name,
        };
    }
    if (typeof valeur === 'object' && valeur !== null) {
        try {
            return JSON.parse(JSON.stringify(valeur));
        } catch {
            return String(valeur);
        }
    }
    return valeur;
}

/** Le journal survit à la fermeture : un plantage signalé le lendemain garde sa trace. */
function lireJournal() {
    try {
        const journal = JSON.parse(localStorage.getItem(JOURNAL_ERREURS_CLE) ?? '[]');
        return Array.isArray(journal) ? journal : [];
    } catch {
        return [];
    }
}

/** Où en était la partie : c'est la première question quand un joueur signale un problème. */
let _decrirePartie = () => /** @type {unknown} */ (null);

/** @param {() => unknown} decrire */
export function brancherContextePartie(decrire) {
    _decrirePartie = decrire;
}

function enregistrerErreurJournal(niveau, args) {
    try {
        const journal = lireJournal();
        const details = args.map(serialiserErreur);
        const horodatage = new Date().toISOString();
        const derniere = journal.at(-1);
        // Une erreur répétée à chaque image ne doit pas chasser les autres du journal.
        if (derniere && JSON.stringify(derniere.details) === JSON.stringify(details)) {
            derniere.fois = (derniere.fois ?? 1) + 1;
            derniere.horodatage = horodatage;
        } else {
            journal.push({
                niveau,
                sessionId,
                horodatage,
                ecran: obtenirContexteLog(),
                partie: _decrirePartie(),
                details,
            });
        }
        localStorage.setItem(
            JOURNAL_ERREURS_CLE,
            JSON.stringify(journal.slice(-JOURNAL_ERREURS_MAX))
        );
    } catch {
        /* stockage indisponible, ou partie indescriptible : l'erreur reste dans la console */
    }
}

function lireVersion() {
    if (typeof document === 'undefined') return '';
    const src = document.querySelector?.('script[src*="?v="]')?.getAttribute('src') ?? '';
    return src.split('?v=')[1] ?? '';
}

export function formaterRapportErreurs() {
    return JSON.stringify(
        {
            version: lireVersion(),
            sessionId,
            horodatage: new Date().toISOString(),
            url: typeof window !== 'undefined' && window.location ? window.location.href : '',
            userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
            affichage:
                typeof window !== 'undefined'
                    ? `${window.innerWidth}×${window.innerHeight} @${window.devicePixelRatio ?? 1}`
                    : '',
            journal: lireJournal(),
        },
        null,
        2
    );
}

export async function copierRapportErreurs() {
    const texte = formaterRapportErreurs();
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(texte);
        return true;
    }
    return false;
}

/** Sur un écran tactile, le menu de partage évite de coller le rapport à la main. */
export function partageRapportPossible() {
    return (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof window !== 'undefined' &&
        window.matchMedia?.('(pointer: coarse)').matches === true
    );
}

/** @returns {Promise<'partage' | 'annule' | 'copie' | 'echec'>} */
export async function transmettreRapportErreurs() {
    if (partageRapportPossible()) {
        try {
            await navigator.share({ title: 'Dernière Ligne', text: formaterRapportErreurs() });
            return 'partage';
        } catch (erreur) {
            if (/** @type {any} */ (erreur)?.name === 'AbortError') return 'annule';
        }
    }
    return (await copierRapportErreurs()) ? 'copie' : 'echec';
}

export const logger = {
    debug(...args) {
        if (DEBUG) console.debug('[DerniereLigne]', ...formaterArgs(args));
    },
    info(...args) {
        if (DEBUG) console.info('[DerniereLigne]', ...formaterArgs(args));
    },
    warn(...args) {
        console.warn('[DerniereLigne]', ...formaterArgs(args));
        enregistrerErreurJournal('warn', args);
    },
    error(...args) {
        console.error('[DerniereLigne]', ...formaterArgs(args));
        if (DEBUG) {
            const err = args.find((a) => a instanceof Error);
            if (err?.stack) console.error(err.stack);
        }
        enregistrerErreurJournal('error', args);
    },
};

export function afficherErreurUtilisateur(message) {
    const banniere = document.getElementById('banniere-erreur');
    if (!banniere) return;
    const texte = document.getElementById('banniere-erreur-texte');
    if (texte) texte.textContent = message;
    banniere.classList.add('visible');
}
