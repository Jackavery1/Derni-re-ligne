export const CUTSCENES_ENTREE_OCEAN = {
    monde_ocean: {
        scene: 'observatoire',
        lignes: [
            {
                personnage: 'robo',
                texte: "On n'entend plus rien, ici. Même mes pas ne font pas de bruit.",
                humeur: 'neutre',
            },
            {
                personnage: 'robo',
                texte: 'Je vais parler un peu, du coup. Pour vérifier que je marche encore.',
                humeur: 'alerte',
            },
            {
                personnage: 'narrateur',
                texte: "Au loin, dans l'eau noire, quelque chose s'arrête de bouger pour l'écouter.",
            },
            {
                personnage: 'robo',
                texte: "Oh, un poisson ! Non. C'est un bloc. Bonjour, le bloc.",
                humeur: 'excite',
            },
            {
                personnage: 'systeme',
                texte: "LE BLOC N'A PAS RÉPONDU. JE LE PRÉCISE, AU CAS OÙ VOUS ATTENDRIEZ.",
                humeur: 'neutre',
            },
            { personnage: 'robo', texte: 'Laisse-lui le temps. Il est timide.', humeur: 'content' },
        ],
    },

    monde_foret: {
        scene: 'fragmentation',
        lignes: [
            {
                personnage: 'narrateur',
                texte: 'Sur un tronc de la Canopée, une flèche gravée au couteau, et un « V ».',
            },
            {
                personnage: 'robo',
                texte: "Elle est passée par là ! Merci, VERA. Pardon, l'arbre.",
                humeur: 'content',
            },
            {
                personnage: 'robo',
                texte: "Il y a une deuxième flèche, dans l'autre sens. Et une troisième, barrée, avec écrit « non, à gauche en fait ».",
                humeur: 'neutre',
            },
            {
                personnage: 'robo',
                texte: "Elle s'est perdue. Ça me rassure un peu.",
                humeur: 'content',
            },
            {
                personnage: 'systeme',
                texte: "RAPPORT D'EXPÉDITION DE VERA, JOUR 1 903 : « PRIS UN RACCOURCI. » JOUR 1 906 : « CE N'ÉTAIT PAS UN RACCOURCI. »",
                humeur: 'neutre',
            },
        ],
    },

    monde_glace: {
        scene: 'seuil_sentinelle',
        lignes: [
            {
                personnage: 'robo',
                texte: 'De la neige ! Enfin, des données gelées. Mais ça tombe comme de la neige !',
                humeur: 'excite',
            },
            {
                personnage: 'robo',
                texte: 'Et quand je pose un bloc, ça sonne. Écoutez. Ding.',
                humeur: 'content',
            },
            {
                personnage: 'narrateur',
                texte: "Entre les piliers de glace, une silhouette fait sa ronde. Elle s'arrête à chaque « ding ».",
            },
            { personnage: 'robo', texte: 'Je vais jouer moins fort.', humeur: 'alerte' },
            {
                personnage: 'systeme',
                texte: "JE COUPE MES VENTILATEURS. SI JE FONDS, SACHEZ QUE C'ÉTAIT PAR DISCRÉTION.",
                humeur: 'gene',
            },
        ],
    },

    monde_boss_2: [
        {
            personnage: 'sentinelle',
            scene: 'seuil_sentinelle',
            texte: 'HALTE ! Plus un geste !',
            humeur: 'agressif',
        },
        { personnage: 'robo', scene: 'seuil_sentinelle', texte: "D'accord.", humeur: 'alerte' },
        {
            personnage: 'sentinelle',
            scene: 'seuil_sentinelle',
            texte: 'Vous venez de bouger la bouche.',
            humeur: 'agressif',
        },
        {
            personnage: 'robo',
            scene: 'seuil_sentinelle',
            texte: "Je n'ai pas de bouche.",
            humeur: 'neutre',
        },
        {
            personnage: 'sentinelle',
            scene: 'seuil_sentinelle',
            texte: '...Exact. Je corrige mon rapport.',
            humeur: 'calme',
        },
        {
            personnage: 'systeme',
            scene: 'seuil_sentinelle',
            texte: "LUI NON PLUS N'A PAS DE BOUCHE, ET ON L'ENTEND DEPUIS CE MATIN.",
            humeur: 'neutre',
        },
        {
            personnage: 'sentinelle',
            scene: 'seuil_sentinelle',
            texte: "L'écran portable aussi est prié de ne plus clignoter.",
            humeur: 'agressif',
        },

        {
            personnage: 'sentinelle',
            scene: 'seuil_sentinelle',
            texte: 'Tout ce qui bouge finit par se casser. Vous allez donc rester ici, immobile, en sécurité, pour toujours.',
            humeur: 'agressif',
        },
        {
            personnage: 'robo',
            scene: 'seuil_sentinelle',
            texte: "C'est gentil. Mais quelqu'un m'attend.",
            humeur: 'triste',
        },
        {
            personnage: 'sentinelle',
            scene: 'seuil_sentinelle',
            texte: 'La dame au casque disait pareil. Elle est partie, et depuis, la glace se fissure. Vous, vous resterez.',
            humeur: 'agressif',
        },
    ],
};
