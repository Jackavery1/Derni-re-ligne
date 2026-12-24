/** Re-attache les handlers apres injection lazy-load de fragments HTML. */
import { lierBoutonsCarteHistoire } from '../histoire/histoire-boutons-carte.js';

let modulesBoutons = null;

function lierTousLesBoutons() {
    const [nav, partie] = modulesBoutons;
    nav.initialiserBoutonsNavigation();
    partie.initialiserBoutonsPartie();
    lierBoutonsCarteHistoire();
}

export async function assurerBoutonsApresFragments() {
    modulesBoutons ??= await Promise.all([
        import('./ui-boutons-navigation.js'),
        import('./ui-boutons-partie.js'),
    ]);
    lierTousLesBoutons();
}

let ecouteurFragmentsOk = false;

export function enregistrerEcouteurFragments() {
    if (ecouteurFragmentsOk || typeof document === 'undefined') return;
    ecouteurFragmentsOk = true;
    document.addEventListener('neo:fragments-injectes', () => {
        // Modules déjà chargés : lier tout de suite, avant que le nouvel écran s'affiche.
        if (modulesBoutons) lierTousLesBoutons();
        else void assurerBoutonsApresFragments();
    });
}
