export const CUTSCENES_ENTREE_PROLOGUE = {
    monde_prologue: [
        {
            personnage: 'systeme',
            scene: 'labo',
            texte: 'UNITÉ R.O.B.O. : DÉMARRAGE',
            humeur: 'neutre',
        },
        {
            personnage: 'systeme',
            scene: 'labo',
            texte: 'MOTEURS : OK. MÉMOIRE : OK. HUMEUR : NON PRÉVUE.',
            humeur: 'neutre',
        },
        {
            personnage: 'robo',
            scene: 'labo',
            texte: "Bonjour ! Je suis réveillé ! C'est normal que ce soit aussi agréable ?",
            humeur: 'excite',
        },
        {
            personnage: 'robo',
            scene: 'labo',
            texte: "Il y a quelqu'un ? J'ai une phrase d'accueil toute prête. Ce serait dommage de la gâcher.",
            humeur: 'neutre',
        },
        {
            personnage: 'vera',
            scene: 'labo',
            texte: "Robo ? C'est toi ? Oh, ça a marché. Ça a marché ! Attends, ne bouge pas, je t'entends très mal.",
            humeur: 'douce',
        },
        {
            personnage: 'robo',
            scene: 'labo',
            texte: "Bonjour, VERA. Je suis Robo, gardien de la Trame, à ton service. Voilà. C'était la phrase.",
            humeur: 'content',
        },
        {
            personnage: 'vera',
            scene: 'labo',
            texte: "Elle est très bien, ta phrase. Écoute, je suis coincée à l'intérieur de la Trame, et tout s'écroule autour de moi.",
            humeur: 'inquiete',
        },
        {
            personnage: 'robo',
            scene: 'labo',
            texte: "Je viens te chercher ! C'est par où ?",
            humeur: 'alerte',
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
        {
            personnage: 'narrateur',
            scene: 'labo',
            texte: 'Personne ne répond. Il reste la grille, et des blocs qui commencent à tomber.',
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
                personnage: 'narrateur',
                texte: 'Le long des coulées, VERA avait planté des repères. Ils ont presque tous fondu.',
            },
            {
                personnage: 'robo',
                texte: 'Presque. Celui-ci tient encore debout.',
                humeur: 'neutre',
            },
            {
                personnage: 'robo',
                texte: 'Elle a traversé tout ça à pied. Je peux bien le faire avec des blocs.',
                humeur: 'content',
            },
            {
                personnage: 'systeme',
                texte: "MARGE DE SURVIE : 12 %. J'ARRONDIS À 15 POUR LE MORAL.",
                humeur: 'neutre',
            },
            { personnage: 'robo', texte: "C'est gentil d'arrondir.", humeur: 'content' },
        ],
    },

    monde_rouille: {
        scene: 'labo',
        lignes: [
            { personnage: 'robo', texte: 'Oh ! Des collègues !', humeur: 'excite' },
            { personnage: 'robo', texte: 'Bonjour ! Vous fabriquez quoi ?', humeur: 'content' },
            {
                personnage: 'narrateur',
                texte: 'Les machines ne répondent pas. Elles empilent des pièces devant une porte fermée depuis des années.',
            },
            {
                personnage: 'robo',
                texte: 'Personne ne vient les chercher, vos pièces. Vous êtes au courant ?',
                humeur: 'triste',
            },
            {
                personnage: 'systeme',
                texte: 'PRODUCTION DU JOUR : 14 000 PIÈCES. COMMANDES DU JOUR : 0. ELLES FÊTENT LEUR MEILLEURE ANNÉE.',
                humeur: 'neutre',
            },

            {
                personnage: 'robo',
                texte: 'Je vais en ranger quelques-unes. Ça leur fera plaisir. Enfin, à moi, ça me fera plaisir.',
                humeur: 'neutre',
            },
        ],
    },

    monde_boss_1: [
        {
            personnage: 'narrateur',
            scene: 'seuil_brasier',
            texte: "Au fond d'Inferno, le feu a une voix.",
        },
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
            personnage: 'brasier',
            scene: 'seuil_brasier',
            texte: 'PERSONNE NE PASSE ! ICI, ON BRÛLE !',
            humeur: 'agressif',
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
            texte: "...Baisser ? On ne m'a jamais demandé ça.",
            humeur: 'calme',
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
            personnage: 'systeme',
            scene: 'seuil_brasier',
            texte: 'POUR LE DOSSIER : « AIDER » SIGNIFIE ICI « ÊTRE FRAPPÉ PAR DU FEU ».',
            humeur: 'alerte',
        },

        {
            personnage: 'brasier',
            scene: 'seuil_brasier',
            texte: 'ALORS ESSAIE, PETIT ! MAIS JE TE PRÉVIENS, ÇA VA CHAUFFER !',
            humeur: 'agressif',
        },
    ],
};
