/** À importer avant le jeu : la langue se choisit pendant l'import. */
Object.defineProperty(globalThis.navigator, 'languages', {
    value: ['fr-FR', 'fr'],
    configurable: true,
});
