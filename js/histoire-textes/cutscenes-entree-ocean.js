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
                texte: "Oh, un poisson ! Non. C'est un bloc. Bonjour, le bloc.",
                humeur: 'excite',
            },
            {
                personnage: 'systeme',
                texte: "LE BLOC N'A PAS RÉPONDU. JE LE PRÉCISE, AU CAS OÙ VOUS ATTENDRIEZ.",
                humeur: 'neutre',
            },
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
                texte: "Il y a une deuxième flèche, dans l'autre sens. Et une troisième, barrée, avec écrit « non, à gauche en fait ».",
                humeur: 'neutre',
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
            texte: 'Tout ce qui bouge finit par se casser. Vous allez donc rester ici, immobile, en sécurité, pour toujours.',
            humeur: 'agressif',
        },
        {
            personnage: 'robo',
            scene: 'seuil_sentinelle',
            texte: "C'est gentil. Mais quelqu'un m'attend.",
            humeur: 'triste',
        },
    ],
};
