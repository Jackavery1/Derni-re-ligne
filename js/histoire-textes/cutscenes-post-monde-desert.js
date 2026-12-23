export const CUTSCENES_POST_MONDE_DESERT = {
    monde_desert: {
        scene: 'observatoire',
        lignes: [
            {
                personnage: 'robo',
                texte: 'Il y avait une page de carnet dans le sable !',
                humeur: 'content',
            },
            {
                personnage: 'robo',
                texte: "« Je sais où elle habite. J'y vais seule. Robo, si tu trouves ça, garde-le bien, je perds tout. V. »",
                humeur: 'neutre',
            },
            {
                personnage: 'narrateur',
                texte: "Robo cherche où ranger la page. Un petit compartiment s'ouvre sur son torse.",
            },
            {
                personnage: 'robo',
                texte: "J'ai une poche ! Depuis quand j'ai une poche ?",
                humeur: 'excite',
            },
            {
                personnage: 'systeme',
                texte: 'DEPUIS LE PLAN N° 3. ANNOTATION DE VERA : « IL VOUDRA GARDER DES CHOSES. »',
                humeur: 'content',
            },
        ],
    },

    monde_eclipse: {
        scene: 'fragmentation',
        lignes: [
            {
                personnage: 'robo',
                texte: "Au milieu, il y a un endroit où il ne fait ni jour ni nuit. Quelqu'un s'y est assis avant moi.",
                humeur: 'neutre',
            },
            {
                personnage: 'robo',
                texte: 'Il y a deux traces par terre. Une petite, et une immense.',
                humeur: 'alerte',
            },
            { personnage: 'robo', texte: "VERA n'était pas toute seule.", humeur: 'neutre' },
        ],
    },

    monde_cyber: {
        scene: 'labo',
        lignes: [
            {
                personnage: 'robo',
                texte: 'La lumière est restée allumée. Il y a une tasse sur le bureau, et une chaise tirée de travers.',
                humeur: 'neutre',
            },
            {
                personnage: 'robo',
                texte: 'Et un post-it ! « ROBO, si tu lis ça, bravo. Ne touche pas à la tasse. »',
                humeur: 'excite',
            },
            {
                personnage: 'robo',
                texte: "Je n'ai pas touché à la tasse. J'ai gardé le post-it.",
                humeur: 'content',
            },
            { personnage: 'robo', texte: 'Elle croyait revenir vite.', humeur: 'triste' },
        ],
    },
};
