import { t } from '../i18n/langue.js';
import { store } from '../etat/store-jeu.js';
import {
    obtenirSecondesRestantesAttenteTrame,
    obtenirProgressionAttenteTrameMs,
    conditionsRuntime,
} from '../histoire/conditions-secrets.js';
import { obtenirEtatHistoire } from '../histoire/histoire-mondes.js';
import { dialogueBossActif, mettreAJourLabelBossAttaque } from '../histoire/boss-dialogues.js';

/** @param {boolean} visible */
export function afficherSectionBoss(visible) {
    if (typeof document === 'undefined') return;
    const sectionBoss = document.getElementById('section-boss');
    const sectionMascotte = document.getElementById('section-mascotte');
    if (sectionBoss) sectionBoss.classList.toggle('element-masque', !visible);
    if (sectionMascotte) sectionMascotte.classList.toggle('element-masque', visible);

    if (visible && store.histoire.boss.actif) {
        const elNom = document.getElementById('boss-nom-affiche');
        if (elNom) {
            elNom.textContent = store.histoire.boss.actif.nom ?? 'BOSS';
            // Éclaircie : le violet de l'Avant-Garde ne se lisait pas sur le fond sombre.
            const couleur = store.histoire.boss.actif.couleur ?? 'var(--rose)';
            elNom.style.color = `color-mix(in srgb, ${couleur} 50%, white)`;
        }
    }
}

export function mettreAJourHPBarBoss() {
    if (typeof document === 'undefined') return;
    const boss = store.histoire.boss.actif;
    if (!boss) return;
    const pct = Math.max(0, (store.histoire.boss.pv / boss.pvMax) * 100);
    const fill = document.getElementById('boss-hp-fill');
    const label = document.getElementById('boss-hp-label');
    if (fill) fill.style.width = `${pct}%`;
    if (label) label.textContent = `${store.histoire.boss.pv} / ${boss.pvMax}`;
    if (fill) {
        if (pct > 60) fill.style.background = store.histoire.boss.actif?.couleur ?? 'var(--vert)';
        else if (pct > 30) fill.style.background = 'var(--jaune)';
        else fill.style.background = 'var(--rose)';
    }
}

/** @param {string} texte */
export function afficherTexteBoss(texte) {
    mettreAJourLabelBossAttaque(texte);
}

/** Appelé à chaque image : n'écrire que ce qui change évite de recalculer la page. */
function ecrire(el, texte) {
    if (el && el.textContent !== texte) el.textContent = texte;
}

/** @param {HTMLElement | null} trameWrap @param {HTMLElement | null} trameFill */
function masquerUiAttenteTrame(trameWrap, trameFill) {
    if (trameWrap?.getAttribute('aria-hidden') === 'true') return;
    if (trameWrap) {
        trameWrap.classList.add('element-masque');
        trameWrap.setAttribute('aria-hidden', 'true');
    }
    if (trameFill) trameFill.style.width = '0%';
}

function afficherUiAttenteTrame(el, attaqueEl, trameWrap, trameFill) {
    const secRestantes = obtenirSecondesRestantesAttenteTrame();
    const progression = obtenirProgressionAttenteTrameMs();
    ecrire(el, secRestantes > 0 ? t('ATTENTE : {0}s', secRestantes) : t('CONDITION VALIDÉE'));
    if (trameWrap) {
        trameWrap.classList.remove('element-masque');
        trameWrap.setAttribute('aria-hidden', 'false');
    }
    if (trameFill) {
        trameFill.style.width = `${Math.round(progression * 100)}%`;
    }
    if (attaqueEl && !dialogueBossActif()) {
        mettreAJourLabelBossAttaque(t('NE RIEN EFFACER…'));
    }
}

export function mettreAJourTimerUIBoss() {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('boss-timer-label');
    const attaqueEl = document.getElementById('boss-attaque-label');
    const trameWrap = document.getElementById('boss-trame-attente-wrap');
    const trameFill = document.getElementById('boss-trame-attente-fill');

    if (store.histoire.boss.actif?.id === 'distorsion' && conditionsRuntime.trameAttenteActive) {
        afficherUiAttenteTrame(el, attaqueEl, trameWrap, trameFill);
        return;
    }

    masquerUiAttenteTrame(trameWrap, trameFill);

    if (store.histoire.boss.actif?.id === 'distorsion' && attaqueEl && !dialogueBossActif()) {
        const etatHist = obtenirEtatHistoire();
        const ct = etatHist?.conditionsTrame;
        const prerequisOk =
            ct &&
            !ct.actionDistorsionFaite &&
            ct.miroirComplete &&
            ct.tousJournauxTrouves &&
            ct.tousBossSansContinue;
        if (prerequisOk) {
            mettreAJourLabelBossAttaque(t("UN ÉCHO RÉSONNE… REMPLISSEZ LE PLATEAU SANS L'EFFACER"));
        }
    }

    if (el && store.histoire.boss.actif) {
        const sec = Math.ceil(store.histoire.boss.timerAttaque / 1000);
        ecrire(el, sec > 0 ? t('PROCHAINE : {0}s', sec) : t('ATTAQUE !'));
    }
}
