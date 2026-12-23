/** À importer avant le jeu : la langue se choisit pendant l'import. */
// Node 20 n'a pas de `navigator` : le jeu prend alors le français de lui-même.
if (globalThis.navigator) {
    Object.defineProperty(globalThis.navigator, 'languages', {
        value: ['fr-FR', 'fr'],
        configurable: true,
    });
}
