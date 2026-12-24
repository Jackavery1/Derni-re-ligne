let _typewriterTimeout = null;
let _typewriterActif = false;

export function typewriterEstActif() {
    return _typewriterActif;
}

export function arreterMachineAEcrire() {
    if (_typewriterTimeout !== null) {
        clearTimeout(_typewriterTimeout);
        _typewriterTimeout = null;
    }
    _typewriterActif = false;
}

export function demarrerTypewriter(el, texte, vitesseMs) {
    arreterMachineAEcrire();
    el.textContent = '';
    _typewriterActif = true;
    let i = 0;
    let echeance = performance.now();

    /** Écrit toutes les lettres dues : sur un appareil lent, le texte garde son rythme. */
    function tapper() {
        if (!_typewriterActif) return;
        const maintenant = performance.now();
        let ajout = '';
        while (i < texte.length && echeance <= maintenant) {
            const lettre = texte[i];
            ajout += lettre;
            i++;
            echeance += /[.,!?;:…—]/.test(lettre) ? vitesseMs * 5 : vitesseMs;
        }
        if (ajout) el.textContent += ajout;
        else if (i >= texte.length) {
            _typewriterActif = false;
            return;
        }
        _typewriterTimeout = setTimeout(tapper, Math.max(0, echeance - maintenant));
    }
    tapper();
}

export function afficherTexteComplet(el, texte) {
    arreterMachineAEcrire();
    el.textContent = texte;
}
