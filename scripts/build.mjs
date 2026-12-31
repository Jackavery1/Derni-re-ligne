import { createHash } from 'crypto';
import * as esbuild from 'esbuild';
import {
    cpSync,
    mkdirSync,
    readFileSync,
    writeFileSync,
    rmSync,
    readdirSync,
    existsSync,
} from 'fs';
import { execSync } from 'child_process';
import { optionsCommunesProd } from './esbuild-prod-options.mjs';
import { listerSortiesTestUniquement } from './budget-exclus-test.mjs';
import { regrouperJs } from './regrouper-js.mjs';

const dist = 'dist';

execSync('node scripts/compresser-icones.mjs', { stdio: 'inherit' });
execSync('node scripts/compresser-images-ui.mjs', { stdio: 'inherit' });
execSync('node scripts/exporter-donnees-json.mjs', { stdio: 'inherit' });
execSync('node scripts/lister-musique.mjs', { stdio: 'inherit' });

rmSync(dist, { recursive: true, force: true });
mkdirSync(`${dist}/js`, { recursive: true });
mkdirSync(`${dist}/data`, { recursive: true });

cpSync('data', `${dist}/data`, { recursive: true });
execSync('node scripts/minifier-json-dist.mjs', { stdio: 'inherit' });

const jsBrut = 'scripts/.cache/js-brut';
rmSync(jsBrut, { recursive: true, force: true });

const buildResult = await esbuild.build({
    ...optionsCommunesProd,
    entryPoints: {
        bundle: 'js/main.js',
        'neo-test-init': 'js/moteur/neo-test-init.js',
        'dev-init': 'js/logique/dev-init.js',
    },
    outdir: jsBrut,
    entryNames: '[name]',
    chunkNames: 'chunk-[hash]',
    sourcemap: false,
    logLevel: 'info',
});

const { prechargements, exclus } = await regrouperJs({
    metafile: buildResult.metafile,
    source: jsBrut,
    sortie: `${dist}/js`,
    exclus: listerSortiesTestUniquement(buildResult.metafile),
});
writeFileSync(`${dist}/js/budget-exclus.json`, JSON.stringify(exclus));

mkdirSync('scripts/.cache', { recursive: true });
writeFileSync('scripts/.cache/metafile-build.json', JSON.stringify(buildResult.metafile));

cpSync('styles', `${dist}/styles`, { recursive: true });
execSync('node scripts/compresser-css.mjs', { stdio: 'inherit' });
cpSync('html', `${dist}/html`, { recursive: true });
if (existsSync('assets')) {
    cpSync('assets', `${dist}/assets`, {
        recursive: true,
        filter: (src) => {
            const bas = src.toLowerCase();
            if (bas.endsWith('.wav') || bas.endsWith('.ttf') || bas.endsWith('.meta.json')) {
                return false;
            }
            return true;
        },
    });
}
execSync('node scripts/bundler-cutscenes-css.mjs dist/assets/cutscenes', { stdio: 'inherit' });
// Script autonome charge avant le bundle : previent si le jeu ne demarre pas.
mkdirSync(`${dist}/js/ui`, { recursive: true });
cpSync('js/ui/chargement-watchdog.js', `${dist}/js/ui/chargement-watchdog.js`);
cpSync('manifest.json', `${dist}/manifest.json`);
for (const page of ['confidentialite.html', 'privacy.html', 'credits.html', 'licences-polices.txt'])
    cpSync(page, `${dist}/${page}`);
cpSync('img', `${dist}/img`, { recursive: true });

const bundlePath = `${dist}/js/bundle.js`;
const bundleIntegrity =
    'sha384-' + createHash('sha384').update(readFileSync(bundlePath)).digest('base64');

const html = readFileSync('index.html', 'utf8');
writeFileSync(
    `${dist}/index.html`,
    html
        .replace(
            /<script type="module" src="js\/main\.js\?v=[^"']+"><\/script>/,
            `<script type="module" src="js/bundle.js" integrity="${bundleIntegrity}" crossorigin="anonymous"></script>`
        )
        .replace(
            /\n?\s*<script type="module" src="js\/moteur\/neo-test-init\.js[^"]*"><\/script>/,
            ''
        )
        .replace(
            '</head>',
            `${prechargements.map((f) => `<link rel="modulepreload" href="js/${f}" />`).join('')}</head>`
        )
);

cpSync('sw.js', `${dist}/sw.js`);
// Un cache par version : sinon les fichiers de toutes les versions passées s'accumulent.
const versionJeu = JSON.parse(readFileSync('package.json', 'utf8')).version;
const swProd = readFileSync(`${dist}/sw.js`, 'utf8')
    .replace(/const VERSION_SHELL = '[^']*'/, `const VERSION_SHELL = 'dl-shell-v${versionJeu}'`)
    .replace(
        /const SCENES_CUTSCENE_INSTALL = \[[\s\S]*?\];/,
        `const SCENES_CUTSCENE_INSTALL = [
    './assets/splash-chargement.png',
    './assets/cutscenes/cutscenes.css',
    './assets/cutscenes/scene_observatoire.png',
    './assets/cutscenes/scene_labo.png',
    './assets/cutscenes/scene_trame.png',
    './assets/cutscenes/scene_fragmentation.png',
    './assets/cutscenes/scene_seuil_brasier.png',
    './assets/cutscenes/scene_interlude_gardiens.png',
    './assets/cutscenes/scene_interlude_elle.png',
];`
    );
writeFileSync(`${dist}/sw.js`, swProd);
cpSync('sw-precache.js', `${dist}/sw-precache.js`);
cpSync('sw-precache-list.js', `${dist}/sw-precache-list.js`);
execSync('node scripts/generer-precache.mjs --prod', { stdio: 'inherit' });

const jsFiles = readdirSync(`${dist}/js`).filter((f) => f.endsWith('.js') && !f.endsWith('.map'));

console.log(`Build prod → ${dist}/ (bundle + ${jsFiles.length - 1} chunks, SW a deux etages)`);
