import { logger } from '../io/logger.js';
import {
    definirHumeurRoboCutscene,
    dessinerPortraitCutscene,
} from '../rendu/portraits-cutscene.js';
import { dessinerRobo } from '../rendu/rendu-robo.js';
import { convertirHumeurVersCanvas } from '../ui/mascotte-robo.js';
import {
    POSITION_PERSONNAGE,
    COULEUR_PERSONNAGE,
    idPortraitRendu,
} from './histoire-cutscene-config.js';
import { refsDomCutscene, reinitDomPortraitsCutscene } from './histoire-cutscene-ui.js';
import {
    notifierChangementLigneCutscene,
    obtenirHumeurEffectivePortrait,
    obtenirParamsExpressionPortrait,
    obtenirHumeurRoboCutsceneDepuisLigne,
    reinitExpressionsCutscene,
    expressionsCutsceneActives,
} from '../rendu/expressions-cutscene.js';
import { calculerVieDialogue } from '../rendu/animation-parole.js';
import { obtenirEffetsAccessibiliteReduits } from '../ui/accessibilite.js';
import { typewriterEstActif } from './histoire-cutscene-typewriter.js';
import { store } from '../etat/store-jeu.js';

/** Interlocuteurs physiquement présents : visibles avant même leur première réplique. */
const GARDIENS_EN_FACE = new Set(['brasier', 'sentinelle', 'archiviste', 'avantgarde']);

let _personnageGauche = null;
let _personnageDroite = null;
let _rafPortraits = null;
let _dernierIndexLigne = -1;

export function reinitPortraitsCutscene() {
    _personnageGauche = null;
    _personnageDroite = null;
    _dernierIndexLigne = -1;
    reinitExpressionsCutscene();
}

export function detecterParticipantsCutscene(sequenceLignes) {
    const participants = [...new Set(sequenceLignes.map((l) => l.personnage))].filter(
        (p) => p !== 'narrateur' && p !== 'systeme' && POSITION_PERSONNAGE[p] !== 'centre'
    );
    _personnageGauche = participants.find((p) => POSITION_PERSONNAGE[p] === 'gauche') ?? null;
    _personnageDroite =
        participants.find((p) => POSITION_PERSONNAGE[p] && POSITION_PERSONNAGE[p] !== 'gauche') ??
        null;
}

function _dernierLocuteurCote(cote, personnages, jusquAIndex) {
    for (let i = jusquAIndex - 1; i >= 0; i--) {
        const perso = personnages[i] ?? 'narrateur';
        if (perso === 'systeme') continue;
        const pos = POSITION_PERSONNAGE[perso] ?? 'droite';
        if (pos === cote) return perso;
    }
    // ROBO et les gardiens sont là dès le début ; un simple signal (VERA, voix) attend de parler.
    if (cote === 'gauche') return _personnageGauche;
    return _personnageDroite && GARDIENS_EN_FACE.has(_personnageDroite) ? _personnageDroite : null;
}

function _portraitsPourLigne(personnageActuel, personnages, indexLigne) {
    const posActuel = POSITION_PERSONNAGE[personnageActuel] ?? 'droite';
    if (posActuel === 'centre' || personnageActuel === 'systeme') {
        return {
            gauche: _dernierLocuteurCote('gauche', personnages, indexLigne + 1),
            droite: _dernierLocuteurCote('droite', personnages, indexLigne + 1),
            parleGauche: false,
        };
    }

    const parleGauche = posActuel === 'gauche';
    return {
        gauche: parleGauche
            ? personnageActuel
            : _dernierLocuteurCote('gauche', personnages, indexLigne + 1),
        droite: parleGauche
            ? _dernierLocuteurCote('droite', personnages, indexLigne + 1)
            : personnageActuel,
        parleGauche,
    };
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {CanvasRenderingContext2D | null} ctx
 * @param {string | null} personnageId
 * @param {boolean} parle
 * @param {number} ts
 * @param {{ humeur?: string } | null | undefined} ligneCourante
 * @param {'gauche'|'droite'|'centre'} cote
 * @param {boolean} aDeux un interlocuteur est visible en face
 */
function _dessinerPortrait(canvas, ctx, personnageId, parle, ts, ligneCourante, cote, aDeux) {
    if (!ctx || !canvas || !personnageId) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const idRendu = idPortraitRendu(personnageId);
    const vie = calculerVieDialogue({
        parle,
        texteEnCours: typewriterEstActif(),
        cote,
        aDeux,
        t: ts / 1000,
        effetsReduits: obtenirEffetsAccessibiliteReduits(),
    });
    const expressionsActives = expressionsCutsceneActives() && store.histoire.cutscene.enCours;

    const humeur = expressionsActives
        ? obtenirHumeurEffectivePortrait(personnageId, ligneCourante, parle)
        : parle
          ? 'content'
          : 'neutre';

    if (idRendu === 'robo') {
        const humeurRobo = expressionsActives
            ? obtenirHumeurRoboCutsceneDepuisLigne(personnageId, ligneCourante, parle)
            : parle
              ? 'content'
              : 'neutre';
        definirHumeurRoboCutscene(humeurRobo);
        dessinerRobo(
            ctx,
            w,
            h,
            /** @type {'neutre'|'content'|'excite'|'triste'|'alerte'} */ (
                convertirHumeurVersCanvas(humeurRobo)
            ),
            ts / 1000,
            { fondTransparent: true, ...vie }
        );
        return;
    }

    const params = expressionsActives
        ? { ...obtenirParamsExpressionPortrait(personnageId, humeur, ts), ...vie }
        : null;

    try {
        dessinerPortraitCutscene(ctx, w, h, idRendu, ts / 1000, { humeur, params });
    } catch (err) {
        logger.warn('[cutscene] erreur portrait :', err);
    }
}

function _etatVisuelPortraits(personnageActuel, personnages, indexLigne, sequenceLignes) {
    const { gauche, droite, parleGauche } = _portraitsPourLigne(
        personnageActuel,
        personnages,
        indexLigne
    );
    const posActuel = POSITION_PERSONNAGE[personnageActuel] ?? 'droite';
    const enEcoute = posActuel === 'centre' || personnageActuel === 'systeme';
    const ligneCourante = sequenceLignes[indexLigne] ?? null;

    return {
        gauche,
        droite,
        parleGauche,
        enEcoute,
        ligneCourante,
        ligneTerminal: personnageActuel === 'systeme' ? ligneCourante : null,
        clsT: !personnages.slice(0, indexLigne + 1).includes('systeme')
            ? 'absent'
            : personnageActuel === 'systeme'
              ? 'parle'
              : 'ecoute',
        clsG: !gauche ? 'absent' : enEcoute || !parleGauche ? 'ecoute' : 'parle',
        clsD: !droite ? 'absent' : enEcoute || parleGauche ? 'ecoute' : 'parle',
        ligneGauche: parleGauche && !enEcoute ? ligneCourante : null,
        ligneDroite: !parleGauche && !enEcoute ? ligneCourante : null,
        couleur: COULEUR_PERSONNAGE[personnageActuel] ?? '#ffffff',
    };
}

export function mettreAJourPortraitsCutscene(
    personnageActuel,
    sequenceLignes,
    personnages,
    indexLigne,
    ts
) {
    const { canvasGauche, canvasDroite, ctxGauche, ctxDroite, canvasTerminal, ctxTerminal } =
        refsDomCutscene;
    if (!canvasGauche || !canvasDroite) return;

    if (!_personnageGauche && !_personnageDroite) {
        detecterParticipantsCutscene(sequenceLignes);
    }

    if (indexLigne !== _dernierIndexLigne && expressionsCutsceneActives()) {
        const ligne = sequenceLignes[indexLigne] ?? {
            personnage: personnages[indexLigne] ?? personnageActuel,
            texte: '',
            humeur: undefined,
        };
        notifierChangementLigneCutscene(indexLigne, ligne, ts);
        _dernierIndexLigne = indexLigne;
    }

    const visuel = _etatVisuelPortraits(personnageActuel, personnages, indexLigne, sequenceLignes);
    const aDeux = Boolean(visuel.gauche && visuel.droite);
    canvasGauche.className = visuel.clsG;
    canvasDroite.className = visuel.clsD;
    if (visuel.gauche) canvasGauche.dataset.personnage = visuel.gauche;
    else delete canvasGauche.dataset.personnage;
    if (visuel.droite) canvasDroite.dataset.personnage = visuel.droite;
    else delete canvasDroite.dataset.personnage;

    // Le Terminal a sa propre place : il reste à l'écran sans jamais cacher un autre personnage.
    if (canvasTerminal) {
        canvasTerminal.className = visuel.clsT;
        if (visuel.clsT !== 'absent') {
            _dessinerPortrait(
                canvasTerminal,
                ctxTerminal,
                'systeme',
                visuel.clsT === 'parle',
                ts,
                visuel.ligneTerminal,
                'centre',
                false
            );
        }
    }

    if (visuel.gauche) {
        _dessinerPortrait(
            canvasGauche,
            ctxGauche,
            visuel.gauche,
            !visuel.enEcoute && visuel.parleGauche,
            ts,
            visuel.ligneGauche,
            'gauche',
            aDeux
        );
    }
    if (visuel.droite) {
        _dessinerPortrait(
            canvasDroite,
            ctxDroite,
            visuel.droite,
            !visuel.enEcoute && !visuel.parleGauche,
            ts,
            visuel.ligneDroite,
            'droite',
            aDeux
        );
    }

    const nomEl = document.getElementById('nom-perso-dialogue');
    if (nomEl) nomEl.style.setProperty('--couleur-perso', visuel.couleur);
}

export function stopBouclePortraitsCutscene() {
    if (_rafPortraits) {
        cancelAnimationFrame(_rafPortraits);
        _rafPortraits = null;
    }
}

export function demarrerBouclePortraitsCutscene(enCours, obtenirContexteFrame) {
    if (_rafPortraits) return;
    function boucle(ts) {
        if (!enCours()) return;
        _rafPortraits = requestAnimationFrame(boucle);
        if (document.hidden) return;
        const ctx = obtenirContexteFrame();
        mettreAJourPortraitsCutscene(
            ctx.personnageParlant,
            ctx.sequenceLignes,
            ctx.personnages,
            ctx.indexLigne,
            ts
        );
    }
    _rafPortraits = requestAnimationFrame(boucle);
}

export function reinitVisuelPortraitsCutscene() {
    reinitPortraitsCutscene();
    reinitDomPortraitsCutscene();
}
