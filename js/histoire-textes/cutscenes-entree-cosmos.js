export const CUTSCENES_ENTREE_COSMOS = {
    monde_fuochi: {
        scene: 'seuil_brasier',
        lignes: [
            {
                personnage: 'robo',
                texte: 'Oh, une rouge ! Une verte ! Une... Pardon. Je reste concentré.',
                humeur: 'excite',
            },
            {
                personnage: 'vera',
                texte: '...Robo ?... tu les vois, de là où tu es ?...',
                humeur: 'glitch',
            },
            {
                personnage: 'robo',
                texte: 'VERA ! Oui, je les vois ! Ils sont magnifiques ! Où es-tu ?',
                humeur: 'excite',
            },

            {
                personnage: 'robo',
                texte: "Elle est vivante. Elle est vivante et elle aime les feux d'artifice !",
                humeur: 'content',
            },
        ],
    },

    monde_cosmos: {
        scene: 'observatoire',
        lignes: [
            { personnage: 'robo', texte: "Il n'y a plus d'étoiles, par ici.", humeur: 'neutre' },
            { personnage: 'distorsion', texte: 'Si. Elles sont éteintes.', humeur: 'menacante' },
            {
                personnage: 'robo',
                texte: "Je connais cette voix. C'est toi qui chantais, dans l'eau.",
                humeur: 'alerte',
            },

            {
                personnage: 'distorsion',
                texte: "Oui. Personne ne m'avait jamais répondu. Va-t'en, maintenant. Avant que les autres se réveillent.",
                humeur: 'souffrante',
            },
        ],
    },

    monde_vide: [
        {
            personnage: 'distorsion',
            scene: 'vide_errance',
            texte: "Je t'avais dit de partir.",
            humeur: 'menacante',
        },
        {
            personnage: 'robo',
            scene: 'vide_errance',
            texte: "Je sais. J'ai très mal obéi.",
            humeur: 'neutre',
        },

        {
            personnage: 'robo',
            scene: 'vide_errance',
            texte: "J'ai quelque chose qui ressemble à de la peur. Mais je peux rester encore un peu, si tu veux.",
            humeur: 'triste',
        },
        {
            personnage: 'distorsion',
            scene: 'vide_errance',
            texte: 'Tu es vraiment un drôle de gardien.',
            humeur: 'curieuse',
        },
    ],

    monde_boss_4: [
        {
            personnage: 'avantgarde',
            scene: 'seuil_avantgarde',
            texte: 'Tu es en retard.',
            humeur: 'calme',
        },
        {
            personnage: 'robo',
            scene: 'seuil_avantgarde',
            texte: 'On avait rendez-vous ?',
            humeur: 'neutre',
        },
        {
            personnage: 'avantgarde',
            scene: 'seuil_avantgarde',
            texte: "Non. Mais je m'entraîne à le dire depuis longtemps.",
            humeur: 'calme',
        },
        {
            personnage: 'robo',
            scene: 'seuil_avantgarde',
            texte: "C'était très réussi.",
            humeur: 'content',
        },
        {
            personnage: 'avantgarde',
            scene: 'seuil_avantgarde',
            texte: "Merci. Derrière cette porte, il y a La Distorsion. Elle frappe fort, et après, elle s'excuse. Je vais te montrer comment elle frappe.",
            humeur: 'calme',
        },
        {
            personnage: 'robo',
            scene: 'seuil_avantgarde',
            texte: "Et comment elle s'excuse ?",
            humeur: 'alerte',
        },

        {
            personnage: 'avantgarde',
            scene: 'seuil_avantgarde',
            texte: 'Ça, tu verras avec elle. En garde.',
            humeur: 'calme',
        },
    ],
};
