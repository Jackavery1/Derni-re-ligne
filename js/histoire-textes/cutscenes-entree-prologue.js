export const CUTSCENES_ENTREE_PROLOGUE = {
    monde_prologue: [
        {
            personnage: 'robo',
            scene: 'labo',
            texte: "Bonjour ! Je suis réveillé ! C'est normal que ce soit aussi agréable ?",
            humeur: 'excite',
        },

        {
            personnage: 'vera',
            scene: 'labo',
            texte: "Robo ? C'est toi ? Oh, ça a marché. Ça a marché ! Attends, ne bouge pas, je t'entends très mal.",
            humeur: 'douce',
        },

        {
            personnage: 'vera',
            scene: 'labo',
            texte: "Écoute, je suis coincée à l'intérieur de la Trame, et tout s'écroule autour de moi.",
            humeur: 'inquiete',
        },

        {
            personnage: 'vera',
            scene: 'labo',
            texte: 'Commence par la grille, devant toi. Chaque ligne complète répare un bout de chemin.',
            humeur: 'determinee',
        },
        {
            personnage: 'vera',
            scene: 'labo',
            texte: "Et surtout, quand tu la verras, tu n'as qu'à...",
            humeur: 'glitch',
        },
        { personnage: 'systeme', scene: 'labo', texte: 'CONNEXION PERDUE', humeur: 'alerte' },
        {
            personnage: 'robo',
            scene: 'labo',
            texte: "VERA ? Je n'ai qu'à quoi ?",
            humeur: 'triste',
        },
    ],

    monde_lave: {
        scene: 'seuil_brasier',
        lignes: [
            {
                personnage: 'robo',
                texte: '900 degrés. Ma notice dit : « À conserver dans un endroit frais et sec. »',
                humeur: 'alerte',
            },
            {
                personnage: 'systeme',
                texte: "MA NOTICE DIT : « NE PAS EXPOSER À LA VAPEUR. » JE N'AI PAS ÉTÉ CONSULTÉ POUR L'ITINÉRAIRE.",
                humeur: 'alerte',
            },

            {
                personnage: 'systeme',
                texte: "MARGE DE SURVIE : 12 %. J'ARRONDIS À 15 POUR LE MORAL.",
                humeur: 'neutre',
            },
        ],
    },

    monde_rouille: {
        scene: 'labo',
        lignes: [
            { personnage: 'robo', texte: 'Oh ! Des collègues !', humeur: 'excite' },
            { personnage: 'robo', texte: 'Bonjour ! Vous fabriquez quoi ?', humeur: 'content' },

            {
                personnage: 'systeme',
                texte: 'PRODUCTION DU JOUR : 14 000 PIÈCES. COMMANDES DU JOUR : 0. ELLES FÊTENT LEUR MEILLEURE ANNÉE.',
                humeur: 'neutre',
            },
        ],
    },

    monde_boss_1: [
        {
            personnage: 'brasier',
            scene: 'seuil_brasier',
            texte: 'QUI EST LÀ ?',
            humeur: 'agressif',
        },
        {
            personnage: 'robo',
            scene: 'seuil_brasier',
            texte: 'Bonjour ! Robo. Je cherche VERA, je ne fais que passer.',
            humeur: 'content',
        },

        {
            personnage: 'robo',
            scene: 'seuil_brasier',
            texte: 'Vous ne pourriez pas baisser un peu ? Juste le temps que je traverse ?',
            humeur: 'neutre',
        },

        {
            personnage: 'brasier',
            scene: 'seuil_brasier',
            texte: "Je ne sais pas faire. Un jour, on m'a dit de brûler. On ne m'a jamais dit quand arrêter.",
            humeur: 'calme',
        },
        {
            personnage: 'robo',
            scene: 'seuil_brasier',
            texte: 'Je peux vous aider, si vous voulez.',
            humeur: 'neutre',
        },

        {
            personnage: 'brasier',
            scene: 'seuil_brasier',
            texte: 'ALORS ESSAIE, PETIT ! MAIS JE TE PRÉVIENS, ÇA VA CHAUFFER !',
            humeur: 'agressif',
        },
    ],
};
