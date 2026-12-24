import { LOCALE, t } from '../i18n/langue.js';
import { BIOMES, ORDRE_BIOMES_LIBRE } from '../config/biomes.js';
import { NOMS_MONDES_REQUIS } from '../config/constellation-donnees.js';
import { obtenirIdIconeBiome } from '../config/biome-icones.js';
import { rendreLisible } from './couleurs-lisibles.js';
import { biomeEstDebloqueParHistoire, obtenirMondeHistoirePourBiome } from '../io/progression.js';
import { modeSprintActif } from './mode-sprint.js';
import { obtenirRecordSprintBiome } from '../io/progression.js';
import { formaterTemps } from './formatage.js';
import { defiPourMonde, desactiverDefiJour } from './mode-defi-jour.js';
import {
    ouvrirPanneauDetail,
    fermerPanneauDetail,
    obtenirPanneauDetailId,
} from '../ui/ui-panneau-detail.js';

/**
 * @param {string} idBiome
 * @param {{
 *   obtenirRecordBiome: (id: string) => number,
 *   obtenirRecordNiveauBiome: (id: string) => number,
 *   calculerEtoiles: (score: number, niveau: number) => number,
 *   formaterEtoiles: (n: number) => string,
 *   appliquerThemeBiome: (id: string) => void,
 *   lancerBiome: () => void,
 *   ouvrirHistoireVersMonde?: (mondeId: string) => void,
 * }} deps
 */
export function ouvrirPanneauBiomeConstellation(idBiome, deps) {
    const biome = BIOMES[idBiome];
    if (!biome) return;

    const verrouille = !biomeEstDebloqueParHistoire(idBiome);
    const record = deps.obtenirRecordBiome(idBiome);
    const niveauRecord = deps.obtenirRecordNiveauBiome(idBiome);
    const etoiles = deps.formaterEtoiles(deps.calculerEtoiles(record, niveauRecord));
    const accent = rendreLisible(biome.lueurCoul ?? biome.ui?.couleurPrimaire ?? '#00f5ff');
    const requis = NOMS_MONDES_REQUIS[idBiome];
    const mondeHistoire = obtenirMondeHistoirePourBiome(idBiome);

    let recordTexte;
    if (verrouille) {
        const nbVerrouilles = ORDRE_BIOMES_LIBRE.filter(
            (id) => !biomeEstDebloqueParHistoire(id)
        ).length;
        recordTexte =
            nbVerrouilles > 0
                ? t(
                      '{0} {1} à débloquer dans l’histoire',
                      nbVerrouilles,
                      nbVerrouilles > 1 ? t('mondes') : t('monde')
                  )
                : t('À débloquer en mode histoire');
    } else if (modeSprintActif) {
        const ms = obtenirRecordSprintBiome(idBiome);
        recordTexte =
            ms > 0 ? t('Meilleur temps : {0}', formaterTemps(ms)) : t('Sprint — chrono 40 lignes');
    } else {
        recordTexte = t('Record : {0} — {1}', record.toLocaleString(LOCALE), etoiles);
    }

    let statut;
    if (verrouille) {
        statut = requis
            ? t('Terminez {0} en mode Histoire pour débloquer ce monde', requis)
            : t('Monde verrouillé');
    } else if (idBiome === 'cosmos' || idBiome === 'fuochi') {
        statut = t('Rythme modéré : ce monde laisse le temps de réfléchir');
    } else {
        statut = t("Prêt pour l'aventure");
    }

    const meta = [recordTexte];
    if (biome.description) meta.push(biome.description);

    /** La fiche vit au-dessus de tous les écrans : sans la fermer, elle recouvrirait la partie. */
    const jouer = () => {
        fermerPanneauBiomeConstellation();
        deps.lancerBiome();
    };

    /** @type {import('../ui/ui-panneau-detail.js').ConfigPanneauDetail} */
    const config = {
        id: `biome-${idBiome}`,
        accent,
        titre: biome.nom,
        sousTitre: biome.tagline ?? '',
        description: statut,
        typoDescription: 'ui',
        lignesMeta: meta,
        verrouille,
        afficherTeaserVerrouille: verrouille,
        icone: { id: obtenirIdIconeBiome(idBiome), taillePixel: 10 },
        actionPrincipale: verrouille ? undefined : { libelle: t('▶ JOUER'), onAction: jouer },
        actionSecondaire:
            verrouille && mondeHistoire
                ? {
                      libelle: t('◈ MODE HISTOIRE'),
                      onAction: () => {
                          fermerPanneauBiomeConstellation();
                          deps.ouvrirHistoireVersMonde?.(mondeHistoire);
                      },
                  }
                : undefined,
    };

    if (!defiPourMonde(idBiome)) desactiverDefiJour();
    ouvrirPanneauDetail(config, { basculerSiMemeId: false });
    afficherBarreModesBiome(idBiome);
    deps.appliquerThemeBiome(idBiome);
}

/** @param {string} idBiome */
export function afficherBarreModesBiome(idBiome) {
    const barre = document.getElementById('sel-barre-modes');
    if (!barre || !BIOMES[idBiome]) return;
    barre.classList.remove('element-masque');
    barre.setAttribute('aria-hidden', 'false');
    void import('../ui/deblocage-ui.js').then(({ mettreAJourVisibiliteModesDebloques }) =>
        mettreAJourVisibiliteModesDebloques()
    );
    void import('./mode-sprint.js').then(({ mettreAJourToggleSprint }) =>
        mettreAJourToggleSprint()
    );
    void import('./mode-defi-jour.js').then(({ mettreAJourToggleDefiJour }) =>
        mettreAJourToggleDefiJour()
    );
    void import('../ui/infobulles-contexte.js').then(({ proposerInfobulleModeJeu }) => {
        if (typeof window !== 'undefined' && window.__NEO_SUPPRESS_MODE_INFOBULLE_AUTO__) return;
        proposerInfobulleModeJeu(modeSprintActif ? 'sprint' : 'sansFin');
    });
}

export function masquerBarreModesBiome() {
    const barre = document.getElementById('sel-barre-modes');
    barre?.classList.add('element-masque');
    barre?.setAttribute('aria-hidden', 'true');
}

export function fermerPanneauBiomeConstellation() {
    if (obtenirPanneauDetailId()?.startsWith('biome-')) {
        fermerPanneauDetail();
    }
    masquerBarreModesBiome();
}

export function panneauBiomeConstellationOuvert() {
    return obtenirPanneauDetailId()?.startsWith('biome-') ?? false;
}
