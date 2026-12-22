export const INTERLUDES = {
    interlude_gardiens: {
        scene: 'interlude_gardiens',
        lignes: [
            {
                personnage: 'systeme',
                texte: "ENTITÉ DÉTECTÉE AU CŒUR D'INFERNO. TAILLE : OUI.",
                humeur: 'alerte',
            },
            {
                personnage: 'robo',
                texte: "« Taille : oui » ? Ce n'est pas une taille, ça.",
                humeur: 'neutre',
            },
            {
                personnage: 'narrateur',
                texte: "Autrefois, chaque monde avait son gardien. Le Brasier chauffait Inferno. La Sentinelle veillait sur les glaces. L'Archiviste rangeait la mémoire.",
            },
            {
                personnage: 'narrateur',
                texte: "Puis tout le monde est parti, et personne n'a pensé à leur dire que leur journée était finie.",
            },
            {
                personnage: 'robo',
                texte: 'Alors il travaille depuis tout ce temps ? Sans une seule pause ?',
                humeur: 'triste',
            },
            {
                personnage: 'robo',
                texte: 'Je vais aller lui parler. Au pire, il me fait fondre.',
                humeur: 'content',
            },
        ],
    },

    interlude_veille: [
        {
            personnage: 'narrateur',
            scene: 'interlude_veille',
            texte: 'Devant la dernière porte, deux silhouettes attendent.',
        },
        {
            personnage: 'avantgarde',
            scene: 'interlude_veille',
            texte: 'Il arrive. Je lui dis quoi ?',
            humeur: 'calme',
        },
        {
            personnage: 'distorsion',
            scene: 'interlude_veille',
            texte: "Rien. Vérifie seulement qu'il est solide.",
            humeur: 'souffrante',
        },
        {
            personnage: 'avantgarde',
            scene: 'interlude_veille',
            texte: "Et s'il ne l'est pas ?",
            humeur: 'calme',
        },
        {
            personnage: 'distorsion',
            scene: 'interlude_veille',
            texte: 'Renvoie-le chez lui. Gentiment. Je ne veux pas en casser un de plus.',
            humeur: 'souffrante',
        },
        {
            personnage: 'avantgarde',
            scene: 'interlude_veille',
            texte: "VERA n'est pas cassée.",
            humeur: 'calme',
        },
        {
            personnage: 'distorsion',
            scene: 'interlude_veille',
            texte: 'Elle ne peut plus partir. Je la tiens trop fort, et je ne sais pas faire moins fort.',
            humeur: 'souffrante',
        },
    ],

    interlude_elle: {
        scene: 'interlude_elle',
        lignes: [
            { personnage: 'narrateur', texte: 'Au même moment, au centre de la Trame.' },
            {
                personnage: 'distorsion',
                texte: "Il a demandé au Brasier s'il avait mal. Vous avez entendu ça ?",
                humeur: 'curieuse',
            },
            {
                personnage: 'distorsion',
                texte: 'Personne ne demande jamais.',
                humeur: 'souffrante',
            },
            {
                personnage: 'distorsion',
                texte: "C'est un piège. C'est toujours un piège.",
                humeur: 'menacante',
            },
            {
                personnage: 'distorsion',
                texte: 'Il dit bonjour aux blocs. Quel genre de piège dit bonjour aux blocs ?',
                humeur: 'curieuse',
            },
            {
                personnage: 'distorsion',
                texte: 'Taisez-vous, toutes. On le laisse passer.',
                humeur: 'souffrante',
            },
            {
                personnage: 'systeme',
                texte: 'ORDRE SUIVI PAR 61 % DES FRAGMENTS. 39 % REFUSENT.',
                humeur: 'alerte',
            },
            {
                personnage: 'distorsion',
                texte: "Évidemment. Je n'arrive même pas à être d'accord avec moi-même.",
                humeur: 'souffrante',
            },
        ],
    },
};
