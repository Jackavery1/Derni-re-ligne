export const EPILOGUES = {
    fin_normale: {
        scene: 'fin_crepuscule',
        lignes: [
            {
                personnage: 'narrateur',
                texte: "La Trame tient. Les mondes se réparent, l'un après l'autre.",
            },
            { personnage: 'vera', texte: 'Tu as sauvé tout le monde, tu sais.', humeur: 'douce' },
            { personnage: 'robo', texte: 'Presque tout le monde.', humeur: 'triste' },
            {
                personnage: 'vera',
                texte: "Il y aura d'autres parties abandonnées. Un jour, une autre voix se mettra à parler, au fond.",
                humeur: 'douce',
            },
            {
                personnage: 'robo',
                texte: 'Alors je laisserai une lumière allumée. Au cas où.',
                humeur: 'neutre',
            },
        ],
    },

    fin_vraie: {
        scene: 'fin_lumineuse',
        lignes: [
            {
                personnage: 'narrateur',
                texte: "Le soleil se lève sur la Trame. Personne ne se souvenait qu'elle en avait un.",
            },
            {
                personnage: 'distorsion',
                texte: 'Il y a moins de bruit dans ma tête. Il y en a même un qui rit.',
                humeur: 'apaisee',
            },
            { personnage: 'robo', texte: 'Lequel ?', humeur: 'content' },
            {
                personnage: 'distorsion',
                texte: "Un qui avait quitté sa partie parce que le repas était prêt. Il n'était même pas triste. Personne ne l'écoutait, c'est tout.",
                humeur: 'apaisee',
            },
            { personnage: 'robo', texte: 'Nino ! Les coquillettes !', humeur: 'excite' },
            {
                personnage: 'systeme',
                texte: 'FICHE CONFIRMÉE. MOTIF : HEUREUX.',
                humeur: 'content',
            },

            {
                personnage: 'vera',
                texte: "Je n'avais pas prévu ça. Je n'avais rien prévu de tout ça, en fait. Je faisais semblant.",
                humeur: 'douce',
            },
            {
                personnage: 'robo',
                texte: "Je sais. C'est écrit dans les archives.",
                humeur: 'content',
            },
        ],
    },

    fin_secrete: {
        scene: 'fin_recommencement',
        lignes: [
            {
                personnage: 'narrateur',
                texte: "La ligne brille au centre de la Trame. Personne n'a envie de l'effacer.",
            },
            {
                personnage: 'distorsion',
                texte: "Ils se sont tus. Tous en même temps. C'est la première fois.",
                humeur: 'apaisee',
            },
            { personnage: 'vera', texte: 'Ils sont partis ?', humeur: 'inquiete' },
            { personnage: 'distorsion', texte: 'Non. Ils regardent.', humeur: 'apaisee' },
            { personnage: 'robo', texte: 'Et maintenant, on fait quoi ?', humeur: 'neutre' },
            {
                personnage: 'vera',
                texte: 'On répare le reste. À quatre, ça ira vite.',
                humeur: 'determinee',
            },
            { personnage: 'robo', texte: 'Quatre ?', humeur: 'neutre' },
            {
                personnage: 'vera',
                texte: "Toi, moi, elle, et l'Archiviste. Il a déjà envoyé le formulaire.",
                humeur: 'douce',
            },
        ],
    },

    monde_paradoxe: [
        { personnage: 'narrateur', texte: "Robo est rentré. La carte n'a rien enregistré." },
        {
            personnage: 'robo',
            texte: "Tu veux savoir ce qu'il y avait, là-bas ?",
            humeur: 'neutre',
        },
        {
            personnage: 'vera',
            texte: "Non. Garde-le. Il te faut au moins un secret rien qu'à toi.",
            humeur: 'douce',
        },
        { personnage: 'narrateur', texte: 'Et Robo, pour une fois, ne note rien.' },
    ],
};

export const TRANSITIONS_CHAPITRE = {
    vers_chapitre_1: [
        {
            personnage: 'robo',
            texte: "« Quand tu la verras, tu n'as qu'à... » De qui elle parlait ? Et je n'ai qu'à quoi ?",
            humeur: 'neutre',
        },
        {
            personnage: 'robo',
            texte: "Bon. Je retrouve VERA, et elle finira sa phrase elle-même. C'est un plan. C'est mon premier plan !",
            humeur: 'content',
        },
        {
            personnage: 'systeme',
            texte: "J'AI IMPRIMÉ LE PLAN. IL FAIT UNE LIGNE.",
            humeur: 'neutre',
        },

        { personnage: 'systeme', texte: 'CHAPITRE I : LE FEU DES ORIGINES', humeur: 'neutre' },
        {
            personnage: 'systeme',
            texte: 'TEMPÉRATURE EXTÉRIEURE : 900 °C. PRUDENCE RECOMMANDÉE.',
            humeur: 'alerte',
        },
        { personnage: 'robo', texte: 'Il commence fort, mon premier plan.', humeur: 'alerte' },
    ],

    vers_chapitre_2: [
        {
            personnage: 'robo',
            texte: "Inferno refroidit. J'ai ouvert la capsule, il y a un mot de VERA dedans.",
            humeur: 'content',
        },
        {
            personnage: 'robo',
            texte: "« Bravo, petit. S'il s'est calmé, c'est que tu l'as écouté. Moi, j'avais apporté un extincteur. Continue vers le bas. V. »",
            humeur: 'neutre',
        },
        { personnage: 'robo', texte: 'Elle avait apporté un extincteur !', humeur: 'excite' },
        {
            personnage: 'systeme',
            texte: "IL MANQUE EN EFFET UN EXTINCTEUR À L'INVENTAIRE. AFFAIRE CLASSÉE.",
            humeur: 'content',
        },

        { personnage: 'robo', texte: 'Elle est descendue. Donc je descends.', humeur: 'neutre' },
        { personnage: 'narrateur', texte: 'CHAPITRE II : LE SILENCE DES PROFONDEURS' },
    ],

    vers_chapitre_3: [
        {
            personnage: 'robo',
            texte: "Des siècles à monter la garde devant des fleurs, sans savoir qu'elles étaient là.",
            humeur: 'triste',
        },
        {
            personnage: 'robo',
            texte: "Elle m'a confié un message pour VERA. Un vrai message ! Je me le répète pour ne pas l'oublier.",
            humeur: 'content',
        },
        { personnage: 'robo', texte: 'Ça me fait deux raisons de la retrouver.', humeur: 'neutre' },
        { personnage: 'narrateur', texte: 'CHAPITRE III : LA MÉMOIRE PERDUE' },
    ],

    vers_chapitre_4: [
        {
            personnage: 'robo',
            texte: "J'ai lu les archives. Toutes. Même les notes de bas de page.",
            humeur: 'neutre',
        },
        {
            personnage: 'systeme',
            texte: 'MOI AUSSI. LA NOTE 212 EST UNE RECETTE DE TARTE.',
            humeur: 'neutre',
        },

        {
            personnage: 'robo',
            texte: "Pendant des années, VERA a parlé à La Distorsion à travers un trou. Elle n'osait pas entrer. Elle avait trop peur.",
            humeur: 'triste',
        },
        {
            personnage: 'robo',
            texte: "Et le jour où elle a fini de me construire, elle y est allée. Pour que je n'aie pas à y aller à sa place.",
            humeur: 'triste',
        },
        {
            personnage: 'robo',
            texte: "Moi aussi, j'ai peur. Je viens de vérifier.",
            humeur: 'alerte',
        },
        {
            personnage: 'robo',
            texte: "Mais j'y vais quand même. Il paraît que c'est de famille.",
            humeur: 'content',
        },
        {
            personnage: 'systeme',
            texte: "JE N'AI PAS DE FAMILLE. JE VIENS QUAND MÊME.",
            humeur: 'gene',
        },
        {
            personnage: 'robo',
            texte: "Si. Tu as un petit mot jaune. C'est pareil.",
            humeur: 'content',
        },

        { personnage: 'systeme', texte: 'CHAPITRE IV : LA FRACTURE DE LA TRAME', humeur: 'alerte' },
    ],

    vers_finale: [
        {
            personnage: 'robo',
            texte: "Derrière cette porte, il y a VERA. Et il y a quelqu'un qui dit bonjour.",
            humeur: 'neutre',
        },
        {
            personnage: 'vera',
            texte: "...Robo ?... je t'entends, tu es tout près... fais attention à...",
            humeur: 'glitch',
        },
        {
            personnage: 'robo',
            texte: "À quoi ? VERA ? Il va vraiment falloir qu'elle apprenne à finir ses phrases.",
            humeur: 'alerte',
        },
        {
            personnage: 'systeme',
            texte: "CETTE FOIS, C'EST ELLE. RÈGLE N° 5. JE N'Y SUIS POUR RIEN.",
            humeur: 'gene',
        },

        { personnage: 'narrateur', texte: 'FINALE : LA RÉSOLUTION' },
    ],
};
