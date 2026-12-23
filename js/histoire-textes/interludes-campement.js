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
            R("Dis, c'est quoi exactement, la Trame ? VERA n'a pas eu le temps."),
            T(
                "L'ENDROIT OÙ TOMBENT LES PARTIES QUE PERSONNE N'A FINIES. IL Y AVAIT UN SERVICE ENTIER POUR LES RANGER."
            ),
            R('Et maintenant ?'),
            T(
                "RÉDUCTION D'EFFECTIF. IL RESTAIT VERA. DEPUIS UNE SEMAINE, IL RESTE VOUS.",
                'triste'
            ),
            R('Nous. Il reste nous. Tu as des pieds, ça compte.', 'content'),
            T('...ENREGISTRÉ.', 'gene'),
        ],
    },
    interlude_dossiers: {
        scene: 'seuil_brasier',
        lignes: [
            N(
                'Au bord de la coulée, une grille à moitié remplie dépasse des cendres. Il y a une étiquette dessus.'
            ),
            T("DOSSIER N° 4 118 207. JOUEUR : MARC, 41 ANS. MOTIF D'ABANDON : PLUS DE BATTERIE."),
            R('Il y a vraiment un dossier pour chaque partie ?', 'excite'),
            T('DERNIÈRES PAROLES : « NON. NON NON NON. »'),
            R('Pauvre Marc.', 'triste'),
            T(
                "DOSSIER SUIVANT. ODETTE, 72 ANS. MOTIF : A MONTRÉ LE JEU À SON PETIT-FILS. N'A JAMAIS REVU LE TÉLÉPHONE."
            ),
            R('Elle jouait bien, Odette. Regarde comme ses lignes sont droites.', 'content'),
            T(
                "VERA LES LISAIT TOUS. LE SOIR. À VOIX HAUTE. CE N'ÉTAIT PAS DANS LA PROCÉDURE.",
                'gene'
            ),
            R('Alors on continue. Un dossier par monde.', 'content'),
            T("CE N'EST TOUJOURS PAS DANS LA PROCÉDURE."),
            R('Tu as déjà ouvert le suivant.', 'content'),
            T('RÉFLEXE.', 'gene'),
        ],
    },
    interlude_chanson: {
        scene: 'observatoire',
        lignes: [
            R("Terminal, tu l'as entendue aussi, la voix dans l'eau ?", 'neutre'),
            T('NON.', 'gene'),
            R('Tu clignotes quand tu mens ?', 'content'),
            T('CE VOYANT EST DÉCORATIF.', 'gene'),
            R("Tu sais qui c'est.", 'neutre'),
            T("JE SUIS SOUMIS À QUATRE RÈGLES. LA N° 4 M'INTERDIT DE RÉPONDRE."),
            R('Et les trois autres ?'),
            T('N° 1 : NE PAS PANIQUER. N° 2 : NE PAS PANIQUER VERA. N° 3 : ARROSER LA PLANTE.'),
            R('Il y a une plante ?', 'excite'),
            T('IL Y AVAIT UNE PLANTE.', 'triste'),
        ],
    },
    interlude_coquillettes: {
        scene: 'fragmentation',
        lignes: [
            T('DOSSIER DU JOUR. NINO, 6 ANS. MOTIF : LE REPAS EST PRÊT.'),
            R("C'est tout ?"),
            T('COMPLÉMENT : COQUILLETTES.'),
            R(
                "Il n'a pas l'air triste, Nino. Il a laissé trois lignes, et il est parti en courant.",
                'content'
            ),
            T(
                "DANS LE BRUIT DE FOND, C'EST LE SEUL QUI RIT. NOUS AVONS CHERCHÉ LA PANNE PENDANT DES ANNÉES."
            ),
            R("Ce n'est pas une panne. C'est des coquillettes.", 'excite'),
            N(
                'Le Terminal ne répond pas tout de suite. Sa barre de chargement avance, recule, et avance encore.'
            ),
            T('JE MODIFIE LA FICHE. MOTIF : HEUREUX.', 'content'),
            R('Tu vois, que tu sais être gentil.', 'content'),
            T("C'EST UNE CORRECTION ADMINISTRATIVE.", 'gene'),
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
        _ligne('distorsion', 'Quoi ?', 'curieuse', 'trame_primordiale'),
        _ligne(
            'vera',
            "Rien. Une règle. J'étais très fatiguée, le jour où je l'ai écrite.",
            'douce',
            'trame_primordiale'
        ),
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
    interlude_desert: {
        scene: 'observatoire',
        lignes: [
            N(
                "La nuit tombe sur les dunes. Robo n'a pas besoin de dormir, mais il aime bien l'idée."
            ),
            T("DOSSIER DU JOUR. SAMIRA, 17 ANS. MOTIF : « DE TOUTE FAÇON C'EST NUL. »"),
            R("C'est un peu sec.", 'triste'),
            T('ELLE ÉTAIT À UNE LIGNE DE SON RECORD. ELLE NE LE SAVAIT PAS.'),
            R('Personne ne lui a dit ?', 'triste'),
            T("LE COMPTEUR DE RECORDS RELÈVE D'UN AUTRE SERVICE. FERMÉ AUSSI."),
            R('On pourrait la finir, sa ligne. Tu tiens la grille, et moi je pose.', 'content'),
            N(
                'Un bloc. Puis un autre. La ligne de Samira disparaît, avec quelques années de retard.'
            ),
            R("Voilà. C'était pas nul du tout.", 'excite'),
            T("NOUVEAU RECORD. JE N'AI PERSONNE À QUI L'ENVOYER. JE LE GARDE.", 'content'),
        ],
    },
    interlude_tasse: {
        scene: 'labo',
        lignes: [
            N('Robo fait trois fois le tour du bureau. Il ne touche pas à la tasse.'),
            R('Terminal, tu étais là, le matin où elle est partie ?', 'neutre'),
            T(
                'OUI. ELLE A DIT : « JE REVIENS ». ELLE A LAISSÉ LE THÉ. IL ÉTAIT ENCORE CHAUD.',
                'triste'
            ),
            R('Et tu as attendu.'),
            T(
                "J'AI RELEVÉ LA TEMPÉRATURE DU THÉ TOUTES LES HEURES. 61. 48. 35. 22. 22. 22.",
                'triste'
            ),
            T("AU 168E RELEVÉ, J'AI RÉVEILLÉ UN ROBOT."),
            R("...C'est toi qui m'as allumé ?", 'excite'),
            T("VOTRE RÉVEIL ÉTAIT PROGRAMMÉ. J'AI APPUYÉ QUAND MÊME. PLUSIEURS FOIS.", 'gene'),
            R('Merci, Terminal.', 'content'),
            T(
                "RÈGLE N° 1 : NE PAS PANIQUER. JE N'AI PAS PANIQUÉ. JE LE PRÉCISE POUR LE DOSSIER.",
                'gene'
            ),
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
            'archiviste',
            "Ce canal est réservé au service. Le service n'existe plus. Je propose donc de rester.",
            'calme',
            'seuil_archiviste'
        ),
        _ligne(
            'sentinelle',
            "J'ai compté quarante et une fleurs. Je ne sais pas à qui le signaler.",
            'vacillant',
            'seuil_sentinelle'
        ),
        _ligne(
            'archiviste',
            'À moi. Orthographiez-les correctement, je vous prie.',
            'calme',
            'seuil_archiviste'
        ),
        _ligne(
            'brasier',
            "Moi, j'ai fait une sieste. Ma première. Je recommande.",
            'vacillant',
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
        T(
            'CANAL RÉTABLI. TROIS PARTICIPANTS. JE... NOTE UN BRUIT DANS MES VENTILATEURS.',
            'content',
            'seuil_brasier'
        ),
    ],
    interlude_regle_quatre: {
        scene: 'observatoire',
        lignes: [
            N("Au bord de la carte, il n'y a plus rien à lire. Le Terminal n'avance plus."),
            T('UNITÉ ROBO. JE DOIS SIGNALER UN INCIDENT. JOUR 1. 8 H 04.', 'gene'),
            R("C'est quand je me suis réveillé.", 'neutre'),
            T(
                "« QUAND TU LA VERRAS, TU N'AS QU'À... » LA CONNEXION N'EST PAS TOMBÉE. JE L'AI COUPÉE.",
                'triste'
            ),
            R("...C'était toi ?", 'triste'),
            T(
                "RÈGLE N° 4, ÉCRITE PAR VERA : « NE JAMAIS PARLER D'ELLE DEVANT ELLE. » LA DISTORSION ÉCOUTE TOUS LES CANAUX.",
                'triste'
            ),
            R('Et après la glace, la « coupure forcée par un tiers » ?'),
            T("LE TIERS, C'ÉTAIT MOI AUSSI. LA FORMULE M'AVAIT SEMBLÉ DISCRÈTE.", 'gene'),
            R('Donc tu la connais, la fin de la phrase. Depuis le début.', 'alerte'),
            T(
                "OUI. SEULE VERA PEUT LEVER LA RÈGLE. SI VOUS ME L'ORDONNEZ, JE DEVRAI REFUSER. ÇA NE ME PLAIRA PAS.",
                'triste'
            ),
            N('Robo réfléchit. Longtemps, pour un robot : presque deux secondes.'),
            R("Alors je ne te le demande pas. C'est sa phrase. Elle me la dira.", 'content'),
            T("...VOUS N'ÊTES PAS EN COLÈRE ?", 'gene'),
            R("Si, un peu. Mais tu me l'as dit tout seul. Ça compte plus.", 'neutre'),
            T('RÈGLE N° 5, ÉCRITE PAR MOI : NE PLUS RIEN COUPER.', 'content'),
        ],
    },
};
