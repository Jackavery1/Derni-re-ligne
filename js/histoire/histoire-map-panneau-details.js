import { t } from '../i18n/langue.js';
import { JOURNAUX_VERA } from '../histoire/histoire-donnees-exports.js';
import { BIOMES } from '../config/biomes.js';
import { obtenirEtatMonde } from './histoire-mondes.js';
import { modeDevActif } from '../logique/mode-dev-etat.js';
import {
    configDifficultePourMonde,
    libelleObjectifPrincipal,
    obtenirEtoilesPersistees,
} from '../logique/gestionnaire-difficulte.js';
import { etapeAtteinte } from '../logique/etapes-monde.js';
import { definirTexteUi } from '../logique/texte-jeu.js';
import { obtenirGuideMondeSecret } from './conditions-secrets.js';
import { obtenirBriefingMecaniqueBoss } from './histoire-map-briefings-boss.js';

function libelleObjectifMonde(mondeId) {
    const config = configDifficultePourMonde(mondeId);
    const etape = etapeAtteinte(mondeId, config.etapes?.length ?? 0);
    if (etape) return t('REPRISE À L’ÉTAPE {0} SUR {1}', etape + 1, config.etapes.length);
    return t('OBJECTIF : {0}', libelleObjectifPrincipal(config).toUpperCase());
}

function _mettreAJourGuideEtAvertissement(monde, etatMonde, estBoss) {
    const elGuide = document.getElementById('histoire-detail-guide');
    const guideSecret = obtenirGuideMondeSecret(monde.id);
    if (elGuide) {
        if (guideSecret && (etatMonde !== 'complete' || monde.estCache)) {
            elGuide.textContent = guideSecret;
            elGuide.classList.remove('element-masque');
        } else {
            elGuide.textContent = '';
            elGuide.classList.add('element-masque');
        }
    }

    const elAvert = document.getElementById('histoire-detail-avert');
    const btnBriefing = document.getElementById('btn-histoire-briefing-distorsion');
    const mondesRespiration = [
        'monde_glace',
        'monde_eclipse',
        'monde_cyber',
        'monde_fuochi',
        'monde_cosmos',
        'monde_vide',
    ];
    const mondesDifficiles = ['monde_miroir', 'monde_trame', 'monde_finale'];
    if (elAvert) {
        let texteAvert = '';
        if (estBoss && etatMonde === 'disponible' && monde.bossId) {
            texteAvert = obtenirBriefingMecaniqueBoss(monde.bossId);
        } else if (etatMonde === 'disponible' && mondesRespiration.includes(monde.id) && !estBoss) {
            texteAvert = t(
                'Courbe en vagues — après les pics de vitesse, des ACCALMIES offrent une respiration.'
            );
        } else if (etatMonde === 'disponible' && mondesDifficiles.includes(monde.id) && !estBoss) {
            texteAvert = t('Monde exigeant : prenez le temps de lire les objectifs et les règles.');
        }
        if (texteAvert) {
            elAvert.textContent = texteAvert;
            elAvert.classList.remove('element-masque');
        } else {
            elAvert.textContent = '';
            elAvert.classList.add('element-masque');
        }
    }

    if (btnBriefing) {
        const afficherBriefing =
            (monde.id === 'monde_boss_4' || monde.id === 'monde_finale') &&
            etatMonde === 'disponible';
        btnBriefing.classList.toggle('element-masque', !afficherBriefing);
    }
}

export function mettreAJourPanneauDetails(etatCarte, monde, etatHist, lancerMondeDepuisCarte) {
    void etatCarte;
    const panneau = document.getElementById('histoire-monde-details');
    if (!panneau || !monde) return;

    const biome = BIOMES[monde.biomeId] ?? BIOMES.classique;
    const etatMonde = obtenirEtatMonde(monde.id, etatHist);
    const estBoss = monde.estBoss;

    const elNom = /** @type {HTMLElement | null} */ (panneau.querySelector('.histoire-detail-nom'));
    if (elNom) {
        definirTexteUi(elNom, monde.nomAffiche);
        elNom.style.setProperty('--detail-couleur', biome.lueurCoul);
    }

    const elType = /** @type {HTMLElement | null} */ (
        panneau.querySelector('.histoire-detail-type')
    );
    if (elType) {
        definirTexteUi(elType, estBoss ? t('⚔ COMBAT DE BOSS') : `${biome.icone} ${biome.nom}`);
        elType.style.setProperty('--detail-couleur', estBoss ? 'var(--rose)' : biome.lueurCoul);
    }

    const elStatut = /** @type {HTMLElement | null} */ (
        panneau.querySelector('.histoire-detail-statut')
    );
    if (elStatut) {
        if (etatMonde === 'complete') {
            elStatut.textContent = t('✓ COMPLÉTÉ');
            elStatut.classList.add('histoire-detail-statut-complete');
            elStatut.classList.remove('histoire-detail-statut-dim');
        } else if (etatMonde === 'disponible') {
            if (estBoss) {
                elStatut.textContent = t('OBJECTIF : VAINCRE LE BOSS');
            } else {
                elStatut.textContent = libelleObjectifMonde(monde.id);
            }
            elStatut.classList.remove('histoire-detail-statut-complete');
            elStatut.classList.add('histoire-detail-statut-dim');
        } else {
            elStatut.textContent = t('🔒 VERROUILLÉ');
            elStatut.classList.remove('histoire-detail-statut-complete');
            elStatut.classList.add('histoire-detail-statut-dim');
        }
    }

    const elEtoiles = /** @type {HTMLElement | null} */ (
        panneau.querySelector('.histoire-detail-etoiles')
    );
    if (elEtoiles) {
        const etoiles = obtenirEtoilesPersistees(etatHist, monde.id);
        elEtoiles.textContent = '';
        etoiles.forEach((obtenue, i) => {
            const span = document.createElement('span');
            span.className = 'histoire-carte-etoile';
            span.textContent = '★';
            span.classList.toggle('histoire-carte-etoile-active', obtenue);
            span.setAttribute('aria-label', t('Étoile {0}{1}', i + 1, obtenue ? ' obtenue' : ''));
            elEtoiles.appendChild(span);
        });
    }

    const elJournal = /** @type {HTMLElement | null} */ (
        panneau.querySelector('.histoire-detail-journal')
    );
    if (elJournal) {
        const journalDispo = JOURNAUX_VERA.find((j) => {
            if (j.biomeId !== monde.biomeId) return false;
            if (etatHist.journauxTrouves.includes(j.id)) return false;
            if (j.condition === 'debloquer_apres_boss_sentinelle') {
                return monde.bossId === 'sentinelle';
            }
            if (j.condition === 'trouver_laboratoire_vera') return monde.id === 'monde_cyber';
            return true;
        });
        elJournal.textContent = journalDispo ? t('📔 TRANSMISSION CACHÉE') : '';
    }

    const btnJouer = /** @type {HTMLButtonElement | null} */ (
        panneau.querySelector('.bouton-jouer-monde')
    );
    if (btnJouer) {
        const peutJouer = modeDevActif() || etatMonde !== 'verrouille';
        btnJouer.classList.toggle('element-masque', !peutJouer);
        btnJouer.textContent = etatMonde === 'complete' ? t('↺ REJOUER') : t('▶ JOUER');
        btnJouer.onclick = () => lancerMondeDepuisCarte(monde);
    }

    _mettreAJourGuideEtAvertissement(monde, etatMonde, estBoss);

    panneau.classList.remove('histoire-panneau-masque');
}
