/** Haltes entre deux mondes : Robo, le Terminal, et ce qui se passe ailleurs au même moment. */
const T = (texte, humeur = 'neutre', scene) => _ligne('systeme', texte, humeur, scene);
const R = (texte, humeur = 'neutre', scene) => _ligne('robo', texte, humeur, scene);
const N = (texte, scene) => _ligne('narrateur', texte, undefined, scene);

/** @param {string} personnage @param {string} texte @param {string} [humeur] @param {string} [scene] */
function _ligne(personnage, texte, humeur, scene) {
    return {
        personnage,
        texte,
        ...(humeur ? { humeur } : {}),
        ...(scene ? { scene } : {}),
    };
}

export const INTERLUDES_CAMPEMENT = {
    interlude_terminal: {
        scene: 'labo',
        lignes: [
            N('Robo va passer la porte quand quelque chose tousse, derrière lui. En vert.'),
            T('UNITÉ R.O.B.O. VOUS PARTEZ SANS LE TERMINAL. ERREUR FRÉQUENTE.'),
            R('Tu peux marcher ? Mais tu es un ordinateur de bureau !', 'excite'),
            T("VERA M'A MIS DES PIEDS EN JUILLET. PERSONNE N'A DEMANDÉ MON AVIS."),
            R('Et le petit mot jaune, là, sur ton écran ?', 'content'),
            T(
                '« SOIS GENTIL. V. » JE NE COMPRENDS PAS CETTE INSTRUCTION. JE LA LAISSE AFFICHÉE.',
                'gene'
            ),
        ],
    },
    interlude_dossiers: {
        scene: 'seuil_brasier',
        lignes: [
            N(
                'Au bord de la coulée, une grille à moitié remplie dépasse des cendres. Il y a une étiquette dessus.'
            ),
            T("DOSSIER N° 4 118 207. JOUEUR : MARC, 41 ANS. MOTIF D'ABANDON : PLUS DE BATTERIE."),

            T('DERNIÈRES PAROLES : « NON. NON NON NON. »'),
            R('Pauvre Marc.', 'triste'),

            T(
                "VERA LES LISAIT TOUS. LE SOIR. À VOIX HAUTE. CE N'ÉTAIT PAS DANS LA PROCÉDURE.",
                'gene'
            ),
            R('Alors on continue. Un dossier par monde.', 'content'),
        ],
    },
    interlude_chanson: {
        scene: 'observatoire',
        lignes: [
            R("Terminal, tu l'as entendue aussi, la voix dans l'eau ?", 'neutre'),
            T('NON.', 'gene'),
            R('Tu clignotes quand tu mens ?', 'content'),
            T('CE VOYANT EST DÉCORATIF.', 'gene'),

            T("JE SUIS SOUMIS À QUATRE RÈGLES. LA N° 4 M'INTERDIT DE RÉPONDRE."),
            R('Et les trois autres ?'),
            T('N° 1 : NE PAS PANIQUER. N° 2 : NE PAS PANIQUER VERA. N° 3 : ARROSER LA PLANTE.'),
        ],
    },
    interlude_coquillettes: {
        scene: 'fragmentation',
        lignes: [
            T('DOSSIER DU JOUR. NINO, 6 ANS. MOTIF : LE REPAS EST PRÊT.'),
            R("C'est tout ?"),
            T('COMPLÉMENT : COQUILLETTES.'),

            T(
                "DANS LE BRUIT DE FOND, C'EST LE SEUL QUI RIT. NOUS AVONS CHERCHÉ LA PANNE PENDANT DES ANNÉES."
            ),
            R("Ce n'est pas une panne. C'est des coquillettes.", 'excite'),

            T('JE MODIFIE LA FICHE. MOTIF : HEUREUX.', 'content'),
        ],
    },
    interlude_ailleurs: [
        N('Au même moment, au centre de la Trame.', 'trame_primordiale'),
        _ligne(
            'vera',
            "Tu l'as encore coupé, mon message. J'étais presque à la fin.",
            'determinee',
            'trame_primordiale'
        ),
        _ligne(
            'distorsion',
            "Ce n'était pas moi, cette fois. C'était ta machine verte.",
            'curieuse',
            'trame_primordiale'
        ),
        _ligne(
            'vera',
            'Le Terminal ? Pourquoi il ferait ça ? Il fait toujours exactement ce que je lui...',
            'inquiete',
            'trame_primordiale'
        ),
        _ligne('vera', 'Oh non.', 'inquiete', 'trame_primordiale'),

        _ligne(
            'distorsion',
            'Tu as froid ? Tu trembles. Je peux serrer plus fort.',
            'souffrante',
            'trame_primordiale'
        ),
        _ligne(
            'vera',
            "Non ! Non. Merci. C'est très gentil. On va dire que c'est parfait comme ça.",
            'inquiete',
            'trame_primordiale'
        ),
    ],

    interlude_tasse: {
        scene: 'labo',
        lignes: [
            R('Terminal, tu étais là, le matin où elle est partie ?', 'neutre'),
            T(
                'OUI. ELLE A DIT : « JE REVIENS ». ELLE A LAISSÉ LE THÉ. IL ÉTAIT ENCORE CHAUD.',
                'triste'
            ),

            T(
                "J'AI RELEVÉ LA TEMPÉRATURE DU THÉ TOUTES LES HEURES. 61. 48. 35. 22. 22. 22.",
                'triste'
            ),
            T("AU 168E RELEVÉ, J'AI RÉVEILLÉ UN ROBOT."),
            R("...C'est toi qui m'as allumé ?", 'excite'),
            T("VOTRE RÉVEIL ÉTAIT PROGRAMMÉ. J'AI APPUYÉ QUAND MÊME. PLUSIEURS FOIS.", 'gene'),
        ],
    },
    interlude_canal: [
        N(
            "Sous les dernières étincelles, le Terminal retrouve l'ancien canal du personnel. Quelqu'un y écrit encore.",
            'seuil_brasier'
        ),
        _ligne(
            'brasier',
            'BONJOUR ! ICI LE BRASIER ! EST-CE QUE ÇA MARCHE ?',
            'agressif',
            'seuil_brasier'
        ),
        _ligne(
            'sentinelle',
            "Vous criez, monsieur. C'est contraire à l'article douze.",
            'calme',
            'seuil_sentinelle'
        ),
        _ligne(
            'brasier',
            'JE NE CRIE PAS ! Ah, si. Pardon. Comme ça, ça va ?',
            'calme',
            'seuil_brasier'
        ),

        _ligne(
            'robo',
            'Coucou, tout le monde ! Vous vous connaissiez ?',
            'excite',
            'seuil_brasier'
        ),
        _ligne(
            'sentinelle',
            'Nous avons travaillé des siècles dans le même bâtiment, monsieur Robo. Nous ne nous étions jamais dit bonjour.',
            'vacillant',
            'seuil_sentinelle'
        ),
        _ligne('brasier', 'Ben, bonjour, alors.', 'calme', 'seuil_brasier'),
    ],
    interlude_regle_quatre: {
        scene: 'observatoire',
        lignes: [
            T('UNITÉ ROBO. JE DOIS SIGNALER UN INCIDENT. JOUR 1. 8 H 04.', 'gene'),

            T(
                "« QUAND TU LA VERRAS, TU N'AS QU'À... » LA CONNEXION N'EST PAS TOMBÉE. JE L'AI COUPÉE.",
                'triste'
            ),
            R("...C'était toi ?", 'triste'),
            T(
                "RÈGLE N° 4, ÉCRITE PAR VERA : « NE JAMAIS PARLER D'ELLE DEVANT ELLE. » LA DISTORSION ÉCOUTE TOUS LES CANAUX.",
                'triste'
            ),

            R('Donc tu la connais, la fin de la phrase. Depuis le début.', 'alerte'),
            T(
                "OUI. SEULE VERA PEUT LEVER LA RÈGLE. SI VOUS ME L'ORDONNEZ, JE DEVRAI REFUSER. ÇA NE ME PLAIRA PAS.",
                'triste'
            ),

            R("Alors je ne te le demande pas. C'est sa phrase. Elle me la dira.", 'content'),

            T('RÈGLE N° 5, ÉCRITE PAR MOI : NE PLUS RIEN COUPER.', 'content'),
        ],
    },
};
