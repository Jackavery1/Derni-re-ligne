/** Contenu du panneau affiché avant chaque monde. */
import { t } from '../i18n/langue.js';
import { BOSS } from '../histoire/histoire-donnees-exports.js';
import { obtenirEtatHistoire } from '../histoire/histoire-mondes.js';
import { DIFFICULTE_MONDES } from '../io/difficulte-mondes-chargement.js';
import { adapterBoss, adapterConfigMonde, modeDifficulte } from '../logique/mode-difficulte.js';
import { libelleMission, lignesOffertes } from '../config/mission-config.js';
import { etapeAtteinte } from '../logique/etapes-monde.js';
import {
    obtenirEtoilesPersistees,
    libelleEtoile,
    libelleObjectifPrincipal,
} from '../logique/gestionnaire-difficulte.js';
import {
    elObjectif as _el,
    masquerObjectif as _masquer,
    afficherObjectif as _afficher,
    texteObjectif as _texte,
} from './ui-objectifs-dom.js';

const CHAPITRES_LABEL = {
    prologue: t('PROLOGUE'),
    chapitre_1: t('CHAPITRE I'),
    chapitre_2: t('CHAPITRE II'),
    chapitre_3: t('CHAPITRE III'),
    chapitre_4: t('CHAPITRE IV'),
    finale: t('FINALE'),
};

function _majEtoileSlot(id, obtenue, cachee, libelle) {
    const el = _el(id);
    if (!el) return;
    el.classList.toggle('objectif-etoile-obtenue', obtenue);
    el.classList.toggle('objectif-etoile-cachee', cachee && !obtenue);
    const lbl = el.querySelector('.objectif-etoile-libelle');
    if (lbl) lbl.textContent = cachee && !obtenue ? '???' : libelle;
}

/** @param {import('../histoire/histoire-donnees-exports.js').SEQUENCE_HISTOIRE[number]} monde */
export function _remplirPanneauPreMonde(monde) {
    const config = adapterConfigMonde(DIFFICULTE_MONDES[monde.id]);
    if (!config) return;

    const etatHist = obtenirEtatHistoire();
    const etoilesSave = obtenirEtoilesPersistees(etatHist, monde.id);
    const chapitre = monde.chapitreId
        ? (CHAPITRES_LABEL[monde.chapitreId] ?? monde.chapitreId.toUpperCase())
        : t('MONDE SECRET');

    const bossInfo =
        monde.bossId && BOSS[monde.bossId] ? adapterBoss(BOSS[monde.bossId]) : undefined;

    _texte('objectif-monde-nom', monde.nomAffiche ?? monde.id);
    _texte(
        'objectif-monde-chapitre',
        config.zen ? chapitre : t('{0} · MODE {1}', chapitre, modeDifficulte().nom)
    );
    _texte('objectif-principal-texte', libelleObjectifPrincipal(config, bossInfo).toUpperCase());

    const reprise = etapeAtteinte(monde.id, config.etapes?.length ?? 0);
    _el('objectif-reprise')?.classList.toggle('element-masque', !reprise);
    if (reprise) {
        _texte(
            'objectif-reprise',
            t('Reprise à l’étape {0} : ce qui est fait reste fait.', reprise + 1)
        );
    }

    const mission = config.boss ? null : config.mission;
    _el('objectif-mission')?.classList.toggle('element-masque', !mission);
    if (mission) {
        const clos = etatHist.dossiersClos?.includes(monde.id);
        _texte('objectif-mission-texte', libelleMission(mission));
        _texte(
            'objectif-mission-gain',
            t(
                '{0} lignes de moins à faire{1}',
                lignesOffertes(config.etapes?.find((e) => e.dossier)?.lignes ?? 0),
                clos ? '' : t(', et une fiche dans le Codex')
            )
        );
    }

    _majEtoileSlot('objectif-etoile-principale', etoilesSave[0], false, t('Objectif principal'));
    _majEtoileSlot('objectif-etoile-2', etoilesSave[1], false, libelleEtoile(config.etoile2));
    _majEtoileSlot('objectif-etoile-3', etoilesSave[2], true, libelleEtoile(config.etoile3));

    if (!config.etoile2) _masquer('objectif-etoile-2');
    else _afficher('objectif-etoile-2');
    if (!config.etoile3) _masquer('objectif-etoile-3');
    else _afficher('objectif-etoile-3');
}
