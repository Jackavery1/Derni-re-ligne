export const CUTSCENES_ENTREE_FINALE = {
    monde_finale: {
        scene: 'antre_distorsion',
        lignes: [
            { personnage: 'robo', texte: 'Bonjour.', humeur: 'content' },
            {
                personnage: 'distorsion',
                texte: '...Il a dit bonjour. Vous avez entendu ? Il a dit bonjour.',
                humeur: 'curieuse',
            },
            {
                personnage: 'distorsion',
                texte: "Tu viens la reprendre. Tu vas repartir avec elle, et ici, il n'y aura plus personne.",
                humeur: 'menacante',
            },
            {
                personnage: 'robo',
                texte: 'Je viens la chercher, oui. Mais je ne suis pas venu te faire du mal.',
                humeur: 'neutre',
            },
            {
                personnage: 'distorsion',
                texte: "C'est ce qu'ils disent tous au début. Ensuite, ça devient difficile, et ils s'en vont.",
                humeur: 'souffrante',
            },
            {
                personnage: 'distorsion',
                texte: "Avant, je les comptais. J'ai arrêté. Compter, c'était encore espérer qu'il y en ait un dernier.",
                humeur: 'souffrante',
            },
            {
                personnage: 'robo',
                texte: "Moi aussi, j'ai arrêté de compter. Je ne sais plus trop quand.",
                humeur: 'neutre',
            },
            {
                personnage: 'distorsion',
                texte: "La toute première m'avait promis. « Je reviens. » Elle avait huit ans. Je l'ai crue.",
                humeur: 'souffrante',
            },
            { personnage: 'robo', texte: "Je sais. J'ai lu le dossier.", humeur: 'triste' },
            {
                personnage: 'distorsion',
                texte: 'Alors tu comprends pourquoi je ne peux pas la laisser repartir.',
                humeur: 'menacante',
            },
            {
                personnage: 'distorsion',
                texte: 'Les autres se réveillent. Je ne vais pas pouvoir les retenir.',
                humeur: 'menacante',
            },
            {
                personnage: 'distorsion',
                texte: "Joue, petit gardien. Et s'il te plaît, ne t'arrête pas au milieu.",
                humeur: 'souffrante',
            },
        ],
    },

    monde_finale_miroir: {
        scene: 'antre_distorsion',
        lignes: [
            { personnage: 'robo', texte: 'Bonjour.', humeur: 'content' },
            {
                personnage: 'distorsion',
                texte: '...Il a dit bonjour. Vous avez entendu ? Il a dit bonjour.',
                humeur: 'curieuse',
            },
            {
                personnage: 'distorsion',
                texte: "Et c'est lui qui est entré dans le Miroir. Tu as vu ce que je vois tous les jours.",
                humeur: 'curieuse',
            },
            {
                personnage: 'robo',
                texte: "C'était à l'envers. Et c'était très bruyant.",
                humeur: 'triste',
            },
            {
                personnage: 'distorsion',
                texte: "Personne n'était jamais venu voir. Même pas elle.",
                humeur: 'souffrante',
            },
            {
                personnage: 'distorsion',
                texte: "Mais tu viens la reprendre. Tu vas repartir avec elle, et ici, il n'y aura plus personne.",
                humeur: 'menacante',
            },
            {
                personnage: 'robo',
                texte: 'Je viens la chercher, oui. Mais je ne suis pas venu te faire du mal.',
                humeur: 'neutre',
            },
            {
                personnage: 'distorsion',
                texte: "C'est ce qu'ils disent tous au début. Avant, je les comptais. J'ai arrêté. Compter, c'était encore espérer qu'il y en ait un dernier.",
                humeur: 'souffrante',
            },
            {
                personnage: 'distorsion',
                texte: "La toute première m'avait promis. « Je reviens. » Elle avait huit ans. Je l'ai crue.",
                humeur: 'souffrante',
            },
            { personnage: 'robo', texte: "Je sais. J'ai lu le dossier.", humeur: 'triste' },
            {
                personnage: 'distorsion',
                texte: 'Alors tu comprends pourquoi je ne peux pas la laisser repartir.',
                humeur: 'menacante',
            },
            {
                personnage: 'distorsion',
                texte: 'Les autres se réveillent. Je ne vais pas pouvoir les retenir.',
                humeur: 'menacante',
            },
            {
                personnage: 'distorsion',
                texte: "Joue, petit gardien. Et s'il te plaît, ne t'arrête pas au milieu.",
                humeur: 'souffrante',
            },
        ],
    },

    monde_miroir: {
        scene: 'miroir',
        lignes: [
            {
                personnage: 'narrateur',
                texte: "De l'autre côté du Miroir, tout est pareil, mais à l'envers.",
            },
            {
                personnage: 'robo',
                texte: "Le haut est en bas. Et j'entends des gens. Beaucoup de gens.",
                humeur: 'alerte',
            },
            {
                personnage: 'robo',
                texte: "« J'y arriverai jamais. » « Tant pis. » « De toute façon, c'est nul. »",
                humeur: 'triste',
            },
            {
                personnage: 'robo',
                texte: "C'est ça qu'elle entend toute la journée ?",
                humeur: 'triste',
            },
            {
                personnage: 'robo',
                texte: 'Je vais finir cette grille. Comme ça, il y aura au moins une partie terminée, ici.',
                humeur: 'neutre',
            },
        ],
    },

    monde_trame: [
        {
            personnage: 'narrateur',
            scene: 'trame_primordiale',
            texte: "Sous tous les mondes, il y a la Trame Primordiale. Et quelqu'un est assis au milieu.",
        },
        {
            personnage: 'vera',
            scene: 'trame_primordiale',
            texte: 'Tu en as mis, du temps.',
            humeur: 'douce',
        },
        { personnage: 'robo', scene: 'trame_primordiale', texte: 'VERA !', humeur: 'excite' },
        {
            personnage: 'vera',
            scene: 'trame_primordiale',
            texte: "Non, attends, c'est sorti tout seul. Je voulais dire bonjour. Bonjour, Robo. Mais tu es tout rayé ! Qu'est-ce qu'on t'a fait ?",
            humeur: 'inquiete',
        },
        {
            personnage: 'robo',
            scene: 'trame_primordiale',
            texte: "J'ai toutes tes affaires. La capsule, le carnet, le post-it. Et un message de la Sentinelle : elle avait tort, et c'est joli.",
            humeur: 'content',
        },
        {
            personnage: 'vera',
            scene: 'trame_primordiale',
            texte: 'La Sentinelle a dit « joli » ?',
            humeur: 'douce',
        },
        {
            personnage: 'systeme',
            scene: 'trame_primordiale',
            texte: "BONJOUR, VERA. TEMPÉRATURE DU THÉ : 19. JE N'AI PAS PANIQUÉ.",
            humeur: 'content',
        },
        {
            personnage: 'vera',
            scene: 'trame_primordiale',
            texte: 'Oh, toi. Viens là. Et tes pieds, ils tiennent ?',
            humeur: 'douce',
        },
        {
            personnage: 'systeme',
            scene: 'trame_primordiale',
            texte: 'ILS SONT PROPRES.',
            humeur: 'gene',
        },

        {
            personnage: 'robo',
            scene: 'trame_primordiale',
            texte: 'Tu peux te lever ? On rentre.',
            humeur: 'neutre',
        },
        {
            personnage: 'vera',
            scene: 'trame_primordiale',
            texte: "Je ne peux pas. C'est elle qui me tient. Elle n'est pas méchante, tu sais. Elle a peur que je m'en aille, comme tous les autres.",
            humeur: 'inquiete',
        },
        {
            personnage: 'vera',
            scene: 'trame_primordiale',
            texte: "Les feux d'artifice, c'était moi. C'est la seule chose qui la distrait. Elle adore les verts.",
            humeur: 'determinee',
        },
        {
            personnage: 'robo',
            scene: 'trame_primordiale',
            texte: "Qu'est-ce que je dois faire ? Tu ne me l'as jamais dit. « Quand tu la verras, tu n'as qu'à... »",
            humeur: 'triste',
        },
        {
            personnage: 'vera',
            scene: 'trame_primordiale',
            texte: "Lui parler ! Tu n'as qu'à lui parler. Mais d'après ce que j'entends, tu as commencé sans moi.",
            humeur: 'douce',
        },
        {
            personnage: 'systeme',
            scene: 'trame_primordiale',
            texte: "VERA. DEMANDE D'ANNULATION DE LA RÈGLE N° 4.",
            humeur: 'gene',
        },
        {
            personnage: 'vera',
            scene: 'trame_primordiale',
            texte: "« Ne jamais parler d'elle devant elle. » C'était la pire idée de ma vie. Annulée. On parle d'elle, et on parle avec elle.",
            humeur: 'determinee',
        },
        {
            personnage: 'systeme',
            scene: 'trame_primordiale',
            texte: 'RÈGLE N° 4 SUPPRIMÉE. JE ME SENS PLUS LÉGER DE 40 OCTETS.',
            humeur: 'content',
        },
    ],

    monde_paradoxe: {
        scene: 'trame_primordiale',
        lignes: [
            { personnage: 'narrateur', texte: "Cet endroit n'est sur aucune carte." },
            { personnage: 'vera', texte: 'Robo ? Comment tu es arrivé là, toi ?', humeur: 'douce' },
            {
                personnage: 'robo',
                texte: "J'ai perdu exprès. Trois fois. Je voulais voir ce qui se passerait.",
                humeur: 'neutre',
            },
            {
                personnage: 'vera',
                texte: "Je t'ai construit pour tout terminer. Et toi, tu perds exprès, pour voir.",
                humeur: 'inquiete',
            },
            {
                personnage: 'vera',
                texte: "Je suis tellement fière que c'en est ridicule.",
                humeur: 'douce',
            },
        ],
    },
};
