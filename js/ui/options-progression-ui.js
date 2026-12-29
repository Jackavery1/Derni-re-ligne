import { t } from '../i18n/langue.js';
import { exporterSauvegarde, importerSauvegarde } from '../io/progression-sauvegarde.js';
import { lierBouton } from './ui-lier-bouton.js';

function pulseExportImport() {
    try {
        if (localStorage.getItem('derniereLigne_haptique') !== 'false') navigator.vibrate?.(8);
    } catch {
        /* ignore */
    }
}

const MARQUEUR_IMPORT = 'data-neo-import-lie';

/** @param {'absente' | 'reprise' | 'conservee'} campagne */
function messageImport(campagne) {
    if (campagne === 'reprise') return t('Partie importée : votre campagne est reprise.');
    if (campagne === 'conservee') {
        return t(
            'Partie importée. La campagne de cet appareil est gardée : elle est au moins aussi avancée.'
        );
    }
    return t('Records importés. Ce fichier ne contient pas de campagne.');
}

async function traiterImportFichier(fichier) {
    if (!fichier) return;

    try {
        const texte = await fichier.text();
        const payload = JSON.parse(texte);
        const resultat = importerSauvegarde(payload);
        if (!resultat.ok) {
            window.alert(resultat.erreur ?? t('Import impossible'));
            return;
        }
        window.alert(messageImport(resultat.campagne));
        // Tout ce qui est en mémoire date d'avant l'import et finirait par l'écraser.
        window.location.reload();
    } catch {
        window.alert(t('Fichier de sauvegarde invalide.'));
    }
}

function lierExportImport({ btnExportId, btnImportId, inputImportId }) {
    lierBouton(btnExportId, () => {
        pulseExportImport();
        const exportData = exporterSauvegarde();
        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const lien = document.createElement('a');
        lien.href = url;
        lien.download = `derniere-ligne-partie-${exportData.exportedAt.slice(0, 10)}.json`;
        lien.click();
        URL.revokeObjectURL(url);
    });

    lierBouton(btnImportId, () => {
        pulseExportImport();
        document.getElementById(inputImportId)?.click();
    });

    const inputImport = document.getElementById(inputImportId);
    if (inputImport instanceof HTMLInputElement && !inputImport.hasAttribute(MARQUEUR_IMPORT)) {
        inputImport.setAttribute(MARQUEUR_IMPORT, '1');
        inputImport.addEventListener('change', async (e) => {
            const cible = /** @type {HTMLInputElement} */ (e.target);
            const fichier = cible.files?.[0];
            cible.value = '';
            await traiterImportFichier(fichier);
        });
    }
}

export function initialiserSauvegardeProgression() {
    lierExportImport({
        btnExportId: 'btn-export-progression',
        btnImportId: 'btn-import-progression',
        inputImportId: 'input-import-progression',
    });
    lierExportImport({
        btnExportId: 'btn-profil-export-progression',
        btnImportId: 'btn-profil-import-progression',
        inputImportId: 'input-profil-import-progression',
    });
}
