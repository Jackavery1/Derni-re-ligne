/** Vérifie que dist/ respecte les limites d'itch.io : https://itch.io/docs/creators/html5 */
import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

const MO = 1024 * 1024;
const erreurs = [];
const fichiers = readdirSync('dist', { recursive: true })
    .map(String)
    .filter((f) => statSync(join('dist', f)).isFile());
const total = fichiers.reduce((t, f) => t + statSync(join('dist', f)).size, 0);

if (!existsSync('dist/index.html')) erreurs.push('index.html absent de la racine');
if (fichiers.length > 1000) erreurs.push(`${fichiers.length} fichiers (maximum 1000)`);
if (total > 500 * MO) erreurs.push(`${Math.round(total / MO)} Mo (maximum 500)`);
for (const f of fichiers) {
    if (f.length > 240) erreurs.push(`chemin trop long : ${f}`);
    if (statSync(join('dist', f)).size > 200 * MO) erreurs.push(`fichier trop lourd : ${f}`);
    if (!/\.(html|css)$/.test(f)) continue;
    const absolu = readFileSync(join('dist', f), 'utf8').match(
        /(?:src|href)=["']\/(?!\/)[^"']*|url\(["']?\/(?!\/)[^)]*/
    );
    if (absolu) erreurs.push(`chemin absolu dans ${f} : ${absolu[0]}`);
}

if (erreurs.length) {
    console.error(`itch.io : ${erreurs.join(' ; ')}`);
    process.exit(1);
}
console.log(`itch.io OK : ${fichiers.length} fichiers, ${(total / MO).toFixed(1)} Mo`);
