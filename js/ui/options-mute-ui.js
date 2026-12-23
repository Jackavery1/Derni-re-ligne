import { DEUX_POINTS, t } from '../i18n/langue.js';
import { AudioMoteur } from '../audio/audio.js';

export function mettreAJourBoutonsMute() {
    const symbole = AudioMoteur.muet ? '🔇' : '🔊';
    const btnJeu = document.getElementById('btn-mute');
    const btnOpts = document.getElementById('btn-toggle-mute');
    if (btnJeu) {
        btnJeu.textContent = symbole;
        btnJeu.setAttribute('aria-pressed', AudioMoteur.muet ? 'true' : 'false');
    }
    if (btnOpts) {
        btnOpts.textContent = AudioMoteur.muet
            ? `${t('🔇 SON')}${DEUX_POINTS}${t('NON')}`
            : `${t('🔊 SON')}${DEUX_POINTS}${t('OUI')}`;
        btnOpts.setAttribute('aria-pressed', AudioMoteur.muet ? 'true' : 'false');
        btnOpts.classList.toggle('opt-toggle--on', AudioMoteur.muet);
    }
}
