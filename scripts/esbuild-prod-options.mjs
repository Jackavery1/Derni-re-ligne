import { resolve } from 'path';
import { creerPluginStripLoggerDebug } from './esbuild-strip-logger.mjs';

export const racineJs = resolve('js');

export function creerPluginStubHistoireFallback() {
    return {
        name: 'stub-histoire-textes-fallback',
        setup(buildApi) {
            buildApi.onResolve({ filter: /histoire-textes\.fallback\.js$/ }, () => ({
                path: resolve(racineJs, 'histoire-textes.fallback.stub.js'),
            }));
        },
    };
}

/** @type {import('esbuild').BuildOptions} */
export const optionsCommunesProd = {
    bundle: true,
    splitting: true,
    format: 'esm',
    minify: true,
    target: ['es2022'],
    legalComments: 'none',
    // Les modules sont toujours lus en UTF-8 : écrire « é » plutôt que « \u00E9 » allège les textes.
    charset: 'utf8',
    drop: ['console', 'debugger'],
    define: {
        __NEO_PROD__: 'true',
    },
    metafile: true,
    plugins: [creerPluginStubHistoireFallback(), creerPluginStripLoggerDebug()],
};
