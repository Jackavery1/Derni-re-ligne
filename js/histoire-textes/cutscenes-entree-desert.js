export const CUTSCENES_ENTREE_DESERT = {
    monde_desert: {
        scene: 'observatoire',
        lignes: [
            {
                personnage: 'narrateur',
                texte: "Des traces de pas dans le sable. Elles tournent en rond, puis elles repartent tout droit, d'un coup.",
            },

            {
                personnage: 'robo',
                texte: 'On ne court pas comme ça quand la nouvelle est bonne.',
                humeur: 'neutre',
            },
            {
                personnage: 'systeme',
                texte: 'LARGEUR DE LA FOULÉE : 1 M 40. MESURE COMPATIBLE AVEC « OH NON ».',
                humeur: 'triste',
            },
        ],
    },

    monde_eclipse: {
        scene: 'fragmentation',
        lignes: [
            {
                personnage: 'narrateur',
                texte: 'En haut de la grille, les blocs flottent. Passé la limite, ils tombent comme des pierres.',
            },
            {
                personnage: 'robo',
                texte: "D'accord. Je réfléchis en haut, et je panique en bas.",
                humeur: 'content',
            },
            {
                personnage: 'systeme',
                texte: "J'AI ESSAYÉ. JE PANIQUE AUSSI EN HAUT.",
                humeur: 'gene',
            },
        ],
    },

    monde_cyber: {
        scene: 'labo',
        lignes: [
            {
                personnage: 'robo',
                texte: "Son laboratoire ! C'est écrit sur la porte !",
                humeur: 'excite',
            },
            {
                personnage: 'robo',
                texte: 'Il y a aussi écrit « fermé », « vraiment fermé », et « sauf Robo ».',
                humeur: 'neutre',
            },

            {
                personnage: 'narrateur',
                texte: "Sous le verrou, une petite note : « Quatre lignes d'un coup, trois fois. Comme ça, je saurai que c'est toi. V. »",
            },
        ],
    },

    monde_boss_3: [
        {
            personnage: 'archiviste',
            scene: 'seuil_archiviste',
            texte: 'Numéro de dossier ?',
            humeur: 'calme',
        },
        {
            personnage: 'robo',
            scene: 'seuil_archiviste',
            texte: "Je n'en ai pas. Je m'appelle Robo.",
            humeur: 'neutre',
        },

        {
            personnage: 'robo',
            scene: 'seuil_archiviste',
            texte: 'Je voudrais lire les archives de VERA.',
            humeur: 'neutre',
        },
        {
            personnage: 'archiviste',
            scene: 'seuil_archiviste',
            texte: 'Refusé. Elles contiennent des choses qui feraient de la peine.',
            humeur: 'agressif',
        },
        {
            personnage: 'robo',
            scene: 'seuil_archiviste',
            texte: 'De la peine à qui ?',
            humeur: 'neutre',
        },

        {
            personnage: 'archiviste',
            scene: 'seuil_archiviste',
            texte: 'À vous, monsieur Robo. Et maintenant, veuillez reculer.',
            humeur: 'calme',
        },
    ],
};
