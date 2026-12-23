/**
 * Recharge la page quand une nouvelle version du jeu prend la main, sans jamais couper une partie :
 * hors de l'écran titre, on attend que le joueur y revienne. À la première visite, rien à recharger.
 * @param {() => void} recharger
 */
export function surveillerMiseAJour(recharger = () => window.location.reload()) {
    let dejaControlee = Boolean(navigator.serviceWorker.controller);
    let demandee = false;

    const auTitre = () => {
        const titre = document.getElementById('ecran-titre');
        return !titre || titre.classList.contains('actif');
    };

    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!dejaControlee) {
            dejaControlee = true;
            return;
        }
        if (demandee) return;
        demandee = true;
        if (auTitre()) {
            recharger();
            return;
        }
        const observateur = new MutationObserver(() => {
            if (!auTitre()) return;
            observateur.disconnect();
            recharger();
        });
        observateur.observe(/** @type {HTMLElement} */ (document.getElementById('ecran-titre')), {
            attributes: true,
            attributeFilter: ['class'],
        });
    });
}
