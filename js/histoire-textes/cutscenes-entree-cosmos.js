export const CUTSCENES_ENTREE_COSMOS = {
    monde_fuochi: {
        scene: 'seuil_brasier',
        lignes: [
            {
                personnage: 'narrateur',
                texte: "Des feux d'artifice, au milieu de nulle part. Personne ne sait qui les allume.",
            },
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
            { personnage: 'vera', texte: '...tant mieux... regarde-les bien...', humeur: 'glitch' },
            { personnage: 'systeme', texte: 'SIGNAL PERDU', humeur: 'alerte' },
            {
                personnage: 'robo',
                texte: "Elle est vivante. Elle est vivante et elle aime les feux d'artifice !",
                humeur: 'content',
            },
            {
                personnage: 'systeme',
                texte: "JE N'AI RIEN COUPÉ. CETTE FOIS, C'EST VRAIMENT LE SIGNAL.",
                humeur: 'gene',
            },
            { personnage: 'robo', texte: 'Comment ça, « cette fois » ?', humeur: 'neutre' },
            { personnage: 'systeme', texte: 'OH, UNE BLEUE.', humeur: 'gene' },
        ],
    },

    monde_cosmos: {
        scene: 'observatoire',
        lignes: [
            { personnage: 'narrateur', texte: 'Le bord du Cosmos. Après, la carte est blanche.' },
            { personnage: 'robo', texte: "Il n'y a plus d'étoiles, par ici.", humeur: 'neutre' },
            { personnage: 'distorsion', texte: 'Si. Elles sont éteintes.', humeur: 'menacante' },
            {
                personnage: 'robo',
                texte: "Je connais cette voix. C'est toi qui chantais, dans l'eau.",
                humeur: 'alerte',
            },
            { personnage: 'distorsion', texte: "C'est toi qui chantais faux.", humeur: 'curieuse' },
            { personnage: 'robo', texte: 'On chantait la même chose.', humeur: 'content' },
            {
                personnage: 'distorsion',
                texte: "...Oui. Ça ne m'était jamais arrivé. Va-t'en, maintenant. Avant que les autres se réveillent.",
                humeur: 'souffrante',
            },
            {
                personnage: 'systeme',
                texte: "ELLE A DIT « VA-T'EN ». D'HABITUDE, ELLE DIT « RESTE ». JE NOTE UN PROGRÈS, OU UN PROBLÈME.",
                humeur: 'alerte',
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
            personnage: 'distorsion',
            scene: 'vide_errance',
            texte: "Je ne suis pas toute seule, là-dedans. Il y en a qui voulaient que le Brasier te fasse fondre. Et d'autres qui t'encourageaient.",
            humeur: 'souffrante',
        },
        {
            personnage: 'robo',
            scene: 'vide_errance',
            texte: 'Et toi, tu voulais quoi ?',
            humeur: 'neutre',
        },
        {
            personnage: 'distorsion',
            scene: 'vide_errance',
            texte: 'Moi ? Laquelle ?',
            humeur: 'curieuse',
        },
        {
            personnage: 'robo',
            scene: 'vide_errance',
            texte: 'Celle qui me parle.',
            humeur: 'neutre',
        },
        {
            personnage: 'distorsion',
            scene: 'vide_errance',
            texte: "Celle-là est fatiguée. Elle voudrait bien que ça s'arrête, n'importe comment.",
            humeur: 'souffrante',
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
            personnage: 'systeme',
            scene: 'seuil_avantgarde',
            texte: 'JE RESTE DERRIÈRE. JE SUIS UN TRÈS BON DERRIÈRE.',
            humeur: 'gene',
        },
        {
            personnage: 'avantgarde',
            scene: 'seuil_avantgarde',
            texte: 'Toi aussi, tu es en retard.',
            humeur: 'calme',
        },
        {
            personnage: 'avantgarde',
            scene: 'seuil_avantgarde',
            texte: 'Ça, tu verras avec elle. En garde.',
            humeur: 'calme',
        },
    ],
};
