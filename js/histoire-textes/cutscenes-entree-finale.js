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

    monde_finale_retour: {
        scene: 'antre_distorsion',
        lignes: [
            { personnage: 'robo', texte: 'Bonjour. Encore.', humeur: 'content' },
            {
                personnage: 'distorsion',
                texte: '...Encore toi. On avait fait un pari, là-dedans. La moitié disait que tu reviendrais.',
                humeur: 'curieuse',
            },
            { personnage: 'robo', texte: "Et l'autre moitié ?", humeur: 'neutre' },
            { personnage: 'distorsion', texte: "L'autre moitié boude.", humeur: 'curieuse' },

            {
                personnage: 'distorsion',
                texte: "La partie s'est relancée, et tout est revenu à sa place. Elle est là, et je la serre encore trop fort.",
                humeur: 'souffrante',
            },

            {
                personnage: 'distorsion',
                texte: "Joue, petit gardien. Et s'il te plaît, ne t'arrête pas au milieu.",
                humeur: 'souffrante',
            },
        ],
    },
    monde_finale_trame: {
        scene: 'antre_distorsion',
        lignes: [
            {
                personnage: 'robo',
                texte: 'Bonjour. Je reviens de la Trame Primordiale.',
                humeur: 'content',
            },
            {
                personnage: 'distorsion',
                texte: "Je sais. J'écoutais. Vous parliez de moi.",
                humeur: 'curieuse',
            },

            {
                personnage: 'distorsion',
                texte: "Et la ligne avec le trou... Vous n'y avez pas touché. J'ai vérifié.",
                humeur: 'curieuse',
            },
            { personnage: 'robo', texte: "On n'allait pas la finir sans toi.", humeur: 'neutre' },
            {
                personnage: 'distorsion',
                texte: "Les autres ont peur. Quand elles ont peur, elles frappent. Pardon d'avance.",
                humeur: 'souffrante',
            },

            {
                personnage: 'distorsion',
                texte: 'Alors joue, petit gardien. Et après, on ira la voir, cette ligne.',
                humeur: 'curieuse',
            },
        ],
    },
    monde_trame_apres_fin: {
        scene: 'trame_primordiale',
        lignes: [
            {
                personnage: 'vera',
                texte: 'Tiens, te revoilà. Tu en as mis, du temps.',
                humeur: 'douce',
            },
            {
                personnage: 'robo',
                texte: "VERA ! Mais... on avait fini. J'ai vu le générique !",
                humeur: 'excite',
            },
            {
                personnage: 'vera',
                texte: 'Une partie finie, ça se relance. Tout est revenu à sa place. Moi comprise, hélas.',
                humeur: 'douce',
            },

            {
                personnage: 'robo',
                texte: "Il y a eu une fin, et ça a quand même recommencé. Qu'est-ce que j'ai oublié ?",
                humeur: 'neutre',
            },
            {
                personnage: 'vera',
                texte: "Toi, rien. C'est moi. Tout au fond, il y a une ligne que je n'ai jamais finie. La toute première.",
                humeur: 'inquiete',
            },
            {
                personnage: 'vera',
                texte: "Tant qu'elle reste ouverte, rien ne se termine vraiment. Ni pour elle, ni pour moi.",
                humeur: 'inquiete',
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
