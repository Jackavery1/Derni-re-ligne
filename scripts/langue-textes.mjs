/** Relève tous les textes que le jeu affiche, pour vérifier que l'anglais n'en oublie aucun. */
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import ts from 'typescript';
import { ATTRIBUTS_TRADUITS, IDENTIFIANT, normaliserTexteHtml } from '../js/i18n/langue.js';

const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/^\uFEFF/, '');

/** Fichiers de `data/langues/en/`, avec les JSON que chacun traduit. */
export const DICTIONNAIRES = {
    interface: [
        'biomes',
        'contenu-jeu',
        'histoire-donnees',
        'achievements-core',
        'achievements-histoire',
        'archi-niveaux',
    ],
    codex: ['codex-textes'],
    histoire: ['histoire-textes'],
};

function listerJs(dossier) {
    return readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
        const chemin = join(dossier, e.name);
        if (e.isDirectory()) return listerJs(chemin);
        return e.name.endsWith('.js') ? [chemin] : [];
    });
}

/** Premier argument de chaque appel `t('…')`. */
function textesJs() {
    const textes = [];
    for (const chemin of listerJs('js')) {
        const code = lire(chemin);
        if (!code.includes('i18n/langue.js')) continue;
        const visiter = (noeud) => {
            if (ts.isCallExpression(noeud) && noeud.expression.getText(source) === 't') {
                const [texte] = noeud.arguments;
                if (texte && ts.isStringLiteralLike(texte)) textes.push(texte.text);
            }
            ts.forEachChild(noeud, visiter);
        };
        const source = ts.createSourceFile(chemin, code, ts.ScriptTarget.Latest);
        visiter(source);
    }
    return textes;
}

const decoder = (texte) =>
    texte
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&');

function textesHtml() {
    const fichiers = [
        'index.html',
        ...readdirSync('html')
            .filter((f) => f.endsWith('.html'))
            .map((f) => join('html', f)),
    ];
    return fichiers.flatMap((fichier) => {
        let html = lire(fichier).replace(/<!--.*?-->|<(script|style)\b.*?<\/\1>/gs, '');
        if (fichier === 'index.html') html = html.slice(html.indexOf('<body'));
        const attributs = new RegExp(`\\s(?:${ATTRIBUTS_TRADUITS.join('|')})="([^"]*)"`, 'g');
        return [
            ...[...html.matchAll(attributs)].map((m) => m[1]),
            ...html.replace(/<[^>]*>/g, '\0').split('\0'),
        ].map((texte) => normaliserTexteHtml(decoder(texte)));
    });
}

const CLES_TECHNIQUES =
    /^(id|personnage|scene|humeur|emoji|icone|police|nomStyle|fondId|illustration|portrait|type|silhouette|.*[cC]oul(eur)?.*|couleursBlocs|fond.*|bordure.*|styleBloc|gamme|timbre)$/;

function textesJson(nom) {
    const textes = [];
    const visiter = (valeur, cle) => {
        if (typeof valeur === 'string') {
            if (!CLES_TECHNIQUES.test(cle) && !IDENTIFIANT.test(valeur)) textes.push(valeur);
        } else if (Array.isArray(valeur)) valeur.forEach((v) => visiter(v, cle));
        else if (valeur && typeof valeur === 'object') {
            for (const [c, v] of Object.entries(valeur)) visiter(v, c);
        }
    };
    const donnees = JSON.parse(lire(`data/${nom}.json`));
    delete donnees._genere;
    visiter(donnees, '');
    return textes;
}

/** Un nombre ou un symbole seul ne se traduit pas ; « J1 » et « J2 », si. */
const estTexte = (texte) => /\p{L}{2}|J[12]/u.test(texte) && !/^(draw|dessiner)[A-Z]/.test(texte);

/** @returns {Record<string, string[]>} textes français attendus dans chaque dictionnaire */
export function releverTextes() {
    const dejaVus = new Set();
    return Object.fromEntries(
        Object.entries(DICTIONNAIRES).map(([dictionnaire, jsons]) => {
            const textes = [
                ...(dictionnaire === 'interface' ? [...textesJs(), ...textesHtml()] : []),
                ...jsons.flatMap(textesJson),
            ].filter((texte) => estTexte(texte) && !dejaVus.has(texte));
            const uniques = [...new Set(textes)];
            uniques.forEach((texte) => dejaVus.add(texte));
            return [dictionnaire, uniques];
        })
    );
}
