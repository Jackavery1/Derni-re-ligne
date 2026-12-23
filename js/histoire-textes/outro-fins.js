export const OUTRO_FINS = {
    fin_normale: {
        scene: 'fin_recommencement',
        lignes: [
            {
                personnage: 'narrateur',
                texte: 'VERA répare les fils. Robo range les lignes. Le soir, ils boivent un thé. Enfin, VERA boit un thé.',
            },
            { personnage: 'robo', texte: "Tu crois qu'elle nous entend ?", humeur: 'neutre' },
            { personnage: 'vera', texte: 'Je ne sais pas. Chante toujours.', humeur: 'douce' },
            { personnage: 'systeme', texte: 'JE PEUX FAIRE LES PERCUSSIONS.', humeur: 'gene' },

            {
                personnage: 'narrateur',
                texte: "Robo chante la chanson de son démarrage. C'est un peu faux.",
            },
            {
                personnage: 'narrateur',
                texte: 'Très loin, au fond de la Trame, quelque chose reprend la note.',
            },
            { personnage: 'systeme', texte: 'FIN : LE CYCLE', humeur: 'neutre' },
            {
                personnage: 'systeme',
                texte: 'DEUX AUTRES FINS RESTENT À DÉCOUVRIR.',
                humeur: 'neutre',
            },
        ],
    },

    fin_vraie: {
        scene: 'fin_lumineuse',
        lignes: [
            {
                personnage: 'narrateur',
                texte: 'Au centre de la Trame, là où il y avait un trou, il y a maintenant un jardin.',
            },
            {
                personnage: 'distorsion',
                texte: "Les gens abandonnent toujours leurs parties. Moi, je les range. J'en termine une ou deux, quand je m'ennuie.",
                humeur: 'apaisee',
            },
            { personnage: 'robo', texte: 'Elle laisse des trous exprès.', humeur: 'neutre' },
            { personnage: 'distorsion', texte: "C'est pour faire joli.", humeur: 'apaisee' },
            {
                personnage: 'vera',
                texte: "Et toi, Robo ? Ta mission est finie. Qu'est-ce que tu as envie de faire ?",
                humeur: 'douce',
            },
            { personnage: 'robo', texte: "Je ne sais pas. C'est grave ?", humeur: 'neutre' },
            {
                personnage: 'distorsion',
                texte: 'Non. Moi non plus, je ne sais pas. Viens, on va ne pas savoir ensemble.',
                humeur: 'apaisee',
            },
            {
                personnage: 'systeme',
                texte: "PUIS-JE NE PAS SAVOIR AVEC VOUS ? JE N'EN AI PAS L'HABITUDE.",
                humeur: 'gene',
            },
            {
                personnage: 'vera',
                texte: "Viens, toi aussi. Et j'ai racheté une plante.",
                humeur: 'douce',
            },
            { personnage: 'systeme', texte: 'RÈGLE N° 3 RÉACTIVÉE.', humeur: 'content' },

            {
                personnage: 'robo',
                texte: "J'ai quelque chose qui ressemble à de la joie. Je ne le note pas. Je le garde.",
                humeur: 'content',
            },
            { personnage: 'systeme', texte: "FIN : L'HARMONIE", humeur: 'neutre' },
        ],
    },

    fin_secrete: {
        scene: 'fin_recommencement',
        lignes: [
            {
                personnage: 'narrateur',
                texte: "Depuis, quand quelqu'un quitte sa partie en plein milieu, sa ligne ne tombe plus dans le noir.",
            },
            {
                personnage: 'distorsion',
                texte: "Je les accueille. Je leur dis bonjour, et je leur demande s'ils ont mangé. C'est un conseil de VERA.",
                humeur: 'apaisee',
            },
            { personnage: 'vera', texte: 'Ça marche avec tout le monde.', humeur: 'douce' },
            {
                personnage: 'robo',
                texte: "Le Brasier s'occupe du chauffage. La Sentinelle arrose les fleurs. Et l'Avant-Garde dit à tout le monde qu'il est en retard.",
                humeur: 'content',
            },
            {
                personnage: 'systeme',
                texte: "MOI, JE TIENS LES FICHES. JE LES LIS LE SOIR, À VOIX HAUTE. C'EST DANS LA PROCÉDURE. JE L'AI RÉÉCRITE.",
                humeur: 'content',
            },

            {
                personnage: 'distorsion',
                texte: 'Et toi, Robo ? Tu notes quoi ?',
                humeur: 'curieuse',
            },
            {
                personnage: 'robo',
                texte: 'Rien. Je laisse une page blanche. Exprès.',
                humeur: 'content',
            },
            { personnage: 'systeme', texte: 'FIN : LA LIGNE PARFAITE', humeur: 'neutre' },
            {
                personnage: 'narrateur',
                texte: "Quelque part, quelqu'un lance une partie. Le premier bloc tombe. Et cette fois, en bas, on l'attend.",
            },
        ],
    },
};
