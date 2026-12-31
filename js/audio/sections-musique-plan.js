/**
 * Découpage d'une musique en sections : intro, couplet, montée, refrain, pont.
 * Synthé : structure écrite pour chaque monde. Fichier audio : sections détectées à l'oreille
 * (énergie du son), sans aucune annotation à fournir.
 */

/** @typedef {'intro'|'couplet'|'montee'|'refrain'|'pont'} TypeSection */
/** @typedef {{ type: TypeSection, debut: number, fin: number }} Section temps en secondes */

const C = 'couplet';
const M = 'montee';
const R = 'refrain';
const P = 'pont';

/** Structure en mesures : chaque monde a sa respiration. @type {Record<string, [string, number][]>} */
export const STRUCTURES_MONDES = {
    // prettier-ignore
    classique: [[C, 10], [M, 4], [R, 6], [P, 6]],
    // prettier-ignore
    lave: [[C, 6], [M, 3], [R, 8], [C, 4], [M, 3], [R, 8], [P, 4]],
    // prettier-ignore
    rouille: [[C, 8], [M, 4], [R, 6], [P, 3]],
    // La marée : des vagues courtes et régulières.
    // prettier-ignore
    ocean: [[C, 4], [M, 4], [R, 5], [P, 4]],
    // prettier-ignore
    foret: [[C, 12], [M, 4], [R, 7], [P, 6]],
    // prettier-ignore
    glace: [[C, 6], [P, 4], [M, 4], [R, 9]],
    // Longue marche, longue tempête.
    // prettier-ignore
    desert: [[C, 14], [M, 3], [R, 13], [P, 3]],
    // prettier-ignore
    eclipse: [[C, 5], [M, 2], [R, 5], [P, 2], [C, 3], [M, 2], [R, 7], [P, 3]],
    // prettier-ignore
    cyber: [[C, 8], [M, 3], [R, 8], [P, 2], [M, 2], [R, 6]],
    // Le bouquet final revient toujours plus long.
    // prettier-ignore
    fuochi: [[C, 6], [M, 3], [R, 4], [C, 8], [M, 4], [R, 8], [P, 6]],
    // prettier-ignore
    cosmos: [[C, 8], [P, 4], [M, 5], [R, 8]],
    // prettier-ignore
    vide: [[C, 6], [P, 6], [M, 4], [R, 5]],
    // prettier-ignore
    miroir: [[C, 6], [M, 3], [R, 7], [P, 3], [M, 3], [R, 7]],
    // prettier-ignore
    trame: [[C, 6], [M, 3], [R, 8], [M, 2], [R, 10], [P, 4]],
};

const STRUCTURE_DEFAUT = STRUCTURES_MONDES.classique;
const MESURES_INTRO = 3;

/** @param {number} tempo */
export function dureeMesureSec(tempo) {
    return Math.min(2.6, Math.max(1.5, 240 / (tempo || 120)));
}

/**
 * Plan de la musique synthétisée. L'intro n'est jouée qu'une fois, le reste tourne en boucle.
 * @param {string} biomeId
 * @param {number} tempo
 * @returns {{ sections: Section[], debutBoucle: number, duree: number }}
 */
export function planSynthese(biomeId, tempo) {
    const mesure = dureeMesureSec(tempo);
    /** @type {Section[]} */
    const sections = [{ type: 'intro', debut: 0, fin: MESURES_INTRO * mesure }];
    let t = MESURES_INTRO * mesure;
    for (const [type, mesures] of STRUCTURES_MONDES[biomeId] ?? STRUCTURE_DEFAUT) {
        const fin = t + mesures * mesure;
        sections.push({ type: /** @type {TypeSection} */ (type), debut: t, fin });
        t = fin;
    }
    return { sections, debutBoucle: MESURES_INTRO * mesure, duree: t };
}

/**
 * @param {{ sections: Section[], debutBoucle: number, duree: number }} plan
 * @param {number} secondes temps écoulé depuis le début
 */
export function sectionAuTemps(plan, secondes) {
    let t = secondes;
    const boucle = plan.duree - plan.debutBoucle;
    const tour = t >= plan.duree && boucle > 0 ? 1 + Math.floor((t - plan.duree) / boucle) : 0;
    t -= tour * boucle;
    const index = Math.max(
        0,
        plan.sections.findIndex((s) => t < s.fin)
    );
    const section = plan.sections[index];
    return {
        type: section.type,
        cle: `${tour}:${index}`,
        progression: Math.min(1, Math.max(0, (t - section.debut) / (section.fin - section.debut))),
        restant: Math.max(0, section.fin - t),
    };
}

const REFRAIN_MIN_S = 8;
/** Un morceau peut être fort dès le début : le joueur, lui, a besoin de s'installer. */
const PREMIER_REFRAIN_S = 20;
/** Au-delà, le jeu ralentit même si le morceau reste fort : une accélération doit laisser souffler. */
const REFRAIN_MAX_S = 34;
const MONTEE_S = 7;
const PONT_MIN_S = 6;

/** Énergie moyenne par seconde (un échantillon sur huit suffit). @param {Float32Array} canal @param {number} frequence */
export function energieParSeconde(canal, frequence) {
    const n = Math.floor(canal.length / frequence);
    const energie = new Array(n);
    for (let s = 0; s < n; s++) {
        let somme = 0;
        let nb = 0;
        for (let i = s * frequence; i < (s + 1) * frequence; i += 8) {
            somme += canal[i] * canal[i];
            nb++;
        }
        energie[s] = Math.sqrt(somme / nb);
    }
    return energie;
}

function _lisser(valeurs, rayon) {
    return valeurs.map((_, i) => {
        const fenetre = valeurs.slice(Math.max(0, i - rayon), i + rayon + 1);
        return fenetre.reduce((a, b) => a + b, 0) / fenetre.length;
    });
}

/** Regroupe les secondes consécutives qui vérifient le test. */
function _plages(valeurs, test, dureeMin) {
    const plages = [];
    let debut = -1;
    for (let i = 0; i <= valeurs.length; i++) {
        const ok = i < valeurs.length && test(valeurs[i]);
        if (ok && debut < 0) debut = i;
        if (!ok && debut >= 0) {
            if (i - debut >= dureeMin) plages.push([debut, i]);
            debut = -1;
        }
    }
    return plages;
}

function _planRegulier(duree) {
    /** @type {Section[]} */
    const sections = [];
    const cycle = /** @type {[TypeSection, number][]} */ ([
        ['couplet', 20],
        ['montee', MONTEE_S],
        ['refrain', 16],
        ['pont', 8],
    ]);
    for (let t = 0, i = 0; t < duree; i++) {
        const [type, longueur] = cycle[i % cycle.length];
        const fin = Math.min(duree, t + longueur);
        sections.push({ type, debut: t, fin });
        t = fin;
    }
    return sections;
}

/**
 * Détecte les sections d'un morceau d'après son énergie seconde par seconde.
 * Un morceau trop régulier reçoit une alternance fixe.
 * @param {number[]} energie
 * @returns {{ sections: Section[], debutBoucle: number, duree: number }}
 */
export function planDepuisEnergie(energie) {
    const duree = energie.length;
    const complet = (sections) => ({ sections, debutBoucle: 0, duree });
    if (duree < 30) return complet(_planRegulier(Math.max(1, duree)));

    const lisse = _lisser(energie, 3);
    const tri = [...lisse].sort((a, b) => a - b);
    const bas = tri[Math.floor(duree * 0.1)];
    const haut = tri[Math.floor(duree * 0.95)];
    if (haut <= 0 || (haut - bas) / haut < 0.12) return complet(_planRegulier(duree));

    const seuilHaut = bas + (haut - bas) * 0.72;
    const seuilBas = bas + (haut - bas) * 0.25;
    const refrains = _plages(lisse, (v) => v >= seuilHaut, REFRAIN_MIN_S)
        .map(([debut, fin]) => [Math.max(debut, PREMIER_REFRAIN_S), fin])
        .filter(([debut, fin]) => fin - debut >= REFRAIN_MIN_S)
        .map(([debut, fin]) => [debut, Math.min(fin, debut + REFRAIN_MAX_S)]);
    if (!refrains.length) return complet(_planRegulier(duree));

    /** @type {TypeSection[]} */
    const types = new Array(duree).fill('couplet');
    for (const [d, f] of _plages(lisse, (v) => v <= seuilBas, PONT_MIN_S)) types.fill('pont', d, f);
    // Une montée annonce toujours le refrain : jamais d'accélération par surprise.
    for (const [d] of refrains) types.fill('montee', Math.max(0, d - MONTEE_S), d);
    for (const [d, f] of refrains) types.fill('refrain', d, f);

    /** @type {Section[]} */
    const sections = [];
    for (let i = 0; i < duree; i++) {
        const derniere = sections.at(-1);
        if (derniere?.type === types[i]) derniere.fin = i + 1;
        else sections.push({ type: types[i], debut: i, fin: i + 1 });
    }
    return complet(sections);
}

/** @param {AudioBuffer} buffer */
export function analyserMorceau(buffer) {
    return planDepuisEnergie(energieParSeconde(buffer.getChannelData(0), buffer.sampleRate));
}

/**
 * Fait tourner le plan sur la partie répétée du morceau, et non sur le fichier entier.
 * @param {ReturnType<typeof planDepuisEnergie>} plan
 * @param {number[] | undefined} boucle début et fin en secondes
 */
export function calerPlanSurBoucle(plan, boucle) {
    if (!boucle) return plan;
    const [debutBoucle, duree] = boucle;
    const sections = plan.sections.filter((s) => s.debut < duree).map((s) => ({ ...s }));
    const derniere = sections.at(-1);
    if (derniere) derniere.fin = duree;
    return { sections, debutBoucle, duree };
}
