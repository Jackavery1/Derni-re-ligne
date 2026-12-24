let promesseBoutons = null;

/** @returns {Promise<void>} */
export function attendreBoutonsPretes() {
    return promesseBoutons ?? Promise.resolve();
}

export function initialiserBoutons() {
    if (promesseBoutons) return promesseBoutons;
    promesseBoutons = import('./ui-boutons-assurer.js')
        .then(({ assurerBoutonsApresFragments, enregistrerEcouteurFragments }) => {
            enregistrerEcouteurFragments();
            return assurerBoutonsApresFragments();
        })
        // Les raccourcis font partie du « prêt » : sinon Échap reste sans effet juste après le démarrage.
        .then(() =>
            Promise.all([
                import('./ui-raccourcis-histoire.js').then((m) =>
                    m.initialiserRaccourcisHistoire()
                ),
                import('./ui-raccourcis-ecrans.js').then((m) => m.initialiserRaccourcisEcrans()),
            ])
        )
        .then(() => undefined);
    return promesseBoutons;
}
