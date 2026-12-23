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
            ? '🔇 SON\u00a0:\u00a0NON'
            : '🔊 SON\u00a0:\u00a0OUI';
        btnOpts.setAttribute('aria-pressed', AudioMoteur.muet ? 'true' : 'false');
        btnOpts.classList.toggle('opt-toggle--on', AudioMoteur.muet);
    }
}
