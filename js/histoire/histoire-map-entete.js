import { t } from '../i18n/langue.js';
import {
    obtenirEtatHistoire,
    obtenirProchainMondeCarte,
    obtenirProgressionGlobale,
} from './histoire-mondes.js';
import { modeDifficulte } from '../logique/mode-difficulte.js';
import { carnetVide } from './histoire-carnet.js';
import { obtenirResumeConditionsTrame } from './conditions-secrets.js';

function mettreAJourBoutonJouerSuivant() {
    const btn = document.getElementById('btn-histoire-jouer-suivant');
    if (!btn) return;
    const monde = obtenirProchainMondeCarte();
    btn.classList.toggle('element-masque', !monde);
    if (!monde) return;
    btn.textContent = t('▶ JOUER : {0}', monde.nomAffiche);
}

export function mettreAJourEnteteHistoire() {
    mettreAJourBoutonJouerSuivant();
    const elMode = document.getElementById('histoire-prog-difficulte');
    if (elMode) elMode.textContent = t('MODE {0}', modeDifficulte().nom);
    const prog = obtenirProgressionGlobale();
    const elMondes = document.getElementById('histoire-prog-mondes');
    const elJournaux = document.getElementById('histoire-prog-journaux');
    const elTrame = document.getElementById('histoire-prog-trame');
    const btnTrame = document.getElementById('btn-histoire-trame');
    if (elMondes) elMondes.textContent = t('{0}/{1} MONDES', prog.nbCompletes, prog.nbTotal);
    if (elJournaux) {
        elJournaux.textContent = t('{0}/{1} TRANSMISSIONS', prog.nbJournaux, prog.nbJournauxTotal);
        const btn = /** @type {HTMLButtonElement | null} */ (elJournaux.closest('button'));
        if (btn) btn.disabled = carnetVide();
    }

    const etatHist = obtenirEtatHistoire();
    const resumeTrame = obtenirResumeConditionsTrame(etatHist);
    const trameDebloquee = etatHist.mondesCompletes?.includes('monde_trame');
    const elListe = document.getElementById('histoire-trame-detail-liste');
    if (elTrame && btnTrame) {
        if (trameDebloquee) {
            btnTrame.classList.add('element-masque');
            elListe?.replaceChildren();
        } else {
            btnTrame.classList.remove('element-masque');
            btnTrame.classList.toggle(
                'histoire-prog-trame--en-cours',
                resumeTrame.validees < resumeTrame.total
            );
            elTrame.textContent = t('TRAME {0}/{1}', resumeTrame.validees, resumeTrame.total);
            const detail = resumeTrame.details
                .map((d) => `${d.ok ? '✓' : '○'} ${d.libelle}`)
                .join(' · ');
            btnTrame.title = detail;
            if (elListe) {
                elListe.replaceChildren();
                for (const d of resumeTrame.details) {
                    const li = document.createElement('li');
                    li.classList.toggle('histoire-trame-condition-ok', d.ok);
                    li.textContent = `${d.ok ? '✓' : '○'} ${d.libelle}`;
                    elListe.appendChild(li);
                }
            }
        }
    }
}
