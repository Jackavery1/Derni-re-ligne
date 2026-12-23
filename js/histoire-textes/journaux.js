export const DECOUVERTE_LABO = [
    { personnage: 'narrateur', scene: 'labo', texte: "Le verrou saute. Un écran s'allume." },
    {
        personnage: 'vera',
        scene: 'labo',
        texte: "Quatre lignes d'un coup, trois fois de suite. Je savais que tu y arriverais. Bon. J'espérais.",
        humeur: 'douce',
    },
    {
        personnage: 'vera',
        scene: 'labo',
        texte: "Assieds-toi, si tu sais t'asseoir. J'ai oublié de vérifier.",
        humeur: 'determinee',
    },
    {
        personnage: 'vera',
        scene: 'labo',
        texte: "Tu vas rencontrer quelqu'un. J'ai écrit « La Distorsion » dans mes rapports, mais ce n'est pas une panne. C'est une personne. Plusieurs, même.",
        humeur: 'determinee',
    },
    {
        personnage: 'vera',
        scene: 'labo',
        texte: "Chaque partie abandonnée a laissé un petit morceau ici. Un « tant pis ». Un « j'y arriverai jamais ». Il y en a des millions, et un jour, ils se sont mis à parler d'une seule voix.",
        humeur: 'inquiete',
    },
    {
        personnage: 'vera',
        scene: 'labo',
        texte: "Et cette voix a mal, Robo. Tout le temps. C'est pour ça qu'elle casse tout.",
        humeur: 'inquiete',
    },
    {
        personnage: 'vera',
        scene: 'labo',
        texte: "Je pars la voir. Je reviens, d'accord ? Ne m'attends pas pour manger. Enfin, tu ne manges pas. Tu vois ce que je veux dire.",
        humeur: 'determinee',
    },
    {
        personnage: 'robo',
        scene: 'labo',
        texte: 'Elle fait des blagues quand elle a peur. Je le note.',
        humeur: 'triste',
    },
];

export const FRAGMENTS_VERA_SIGNAL = {
    apres_ocean: [
        { personnage: 'systeme', texte: 'SIGNAL PARASITE. FRÉQUENCE INCONNUE.', humeur: 'alerte' },
        {
            personnage: 'vera',
            texte: "...Robo... elle t'a entendu chanter, pas vrai ?...",
            humeur: 'glitch',
        },
        {
            personnage: 'vera',
            texte: "...si elle te dit qu'elle est toute seule, c'est vrai... mais ne va pas la voir tout de suite, tu n'es pas...",
            humeur: 'inquiete',
        },
        { personnage: 'systeme', texte: 'SIGNAL PERDU', humeur: 'alerte' },
    ],

    apres_foret: [
        {
            personnage: 'systeme',
            texte: 'INTERFÉRENCE DÉTECTÉE. DURÉE : 3 SECONDES.',
            humeur: 'alerte',
        },
        {
            personnage: 'vera',
            texte: "...ils sont des milliers, là-dedans... ils parlent tous en même temps, et personne n'écoute...",
            humeur: 'inquiete',
        },
        { personnage: 'systeme', texte: 'SIGNAL PERDU', humeur: 'alerte' },
    ],

    apres_glace: [
        {
            personnage: 'systeme',
            texte: 'TRANSMISSION PARTIELLE. ORIGINE INCONNUE.',
            humeur: 'neutre',
        },
        {
            personnage: 'vera',
            texte: "...j'ai enfin compris ce qu'elle veut... elle ne veut pas nous détruire, elle veut juste...",
            humeur: 'determinee',
        },
        { personnage: 'vera', texte: "...juste qu'on...", humeur: 'glitch' },
        { personnage: 'systeme', texte: 'COUPURE FORCÉE PAR UN TIERS', humeur: 'alerte' },
    ],

    apres_desert: [
        {
            personnage: 'systeme',
            texte: 'FRAGMENT RETROUVÉ. DURÉE : 4 SECONDES.',
            humeur: 'alerte',
        },
        {
            personnage: 'vera',
            texte: "...je t'ai construit trop vite... j'aurais dû t'apprendre à avoir peur d'abord...",
            humeur: 'inquiete',
        },
        {
            personnage: 'vera',
            texte: "...je suis désolée... et je suis fière... les deux en même temps, c'est épuisant...",
            humeur: 'douce',
        },
        { personnage: 'systeme', texte: 'FIN DU FRAGMENT', humeur: 'alerte' },
    ],

    apres_eclipse: [
        {
            personnage: 'systeme',
            texte: 'SIGNAL ENTRANT. SOURCE NON IDENTIFIÉE.',
            humeur: 'alerte',
        },
        {
            personnage: 'distorsion',
            texte: '...le petit robot... il dit bonjour à tout le monde... même aux blocs...',
            humeur: 'curieuse',
        },
        { personnage: 'systeme', texte: "ATTENTION : CE N'ÉTAIT PAS VERA.", humeur: 'alerte' },
    ],

    apres_lave: [
        { personnage: 'systeme', texte: 'BRUIT THERMIQUE SUR LE CANAL 7', humeur: 'alerte' },
        {
            personnage: 'vera',
            texte: "...la chaleur, ce n'est pas un accident... il y a quelqu'un, au fond... ne lui crie pas dessus, il...",
            humeur: 'inquiete',
        },
        { personnage: 'systeme', texte: 'CAPTEUR SATURÉ', humeur: 'alerte' },
    ],

    apres_prologue: [
        { personnage: 'systeme', texte: 'PREMIER SIGNAL. CANAL DE VERA.', humeur: 'neutre' },
        {
            personnage: 'vera',
            texte: "...toutes ces lignes ! J'ai vu la lumière d'ici... continue, petit, tu es sur le bon...",
            humeur: 'douce',
        },
        { personnage: 'systeme', texte: 'SIGNAL PERDU', humeur: 'alerte' },
    ],

    apres_rouille: [
        { personnage: 'systeme', texte: 'INTERFÉRENCE MÉTALLIQUE', humeur: 'alerte' },
        {
            personnage: 'vera',
            texte: "...si tu croises les vieilles machines, dis-leur bonjour de ma part... je leur parlais souvent... ça m'évitait de parler toute seule...",
            humeur: 'douce',
        },
        { personnage: 'systeme', texte: 'FIN DU FRAGMENT', humeur: 'alerte' },
    ],

    apres_cyber: [
        {
            personnage: 'systeme',
            texte: 'MESSAGE CHIFFRÉ. CLÉ DE VERA ACCEPTÉE.',
            humeur: 'neutre',
        },
        {
            personnage: 'vera',
            texte: "...l'Archiviste va t'énerver, il énerve tout le monde... reste poli, il adore ça...",
            humeur: 'determinee',
        },
        { personnage: 'systeme', texte: 'DÉCHIFFREMENT INTERROMPU', humeur: 'alerte' },
    ],

    apres_fuochi: [
        { personnage: 'systeme', texte: 'ÉCHO SONORE. DURÉE : 2 SECONDES.', humeur: 'alerte' },
        {
            personnage: 'vera',
            texte: "...le bouquet final, tu l'as vu ?... rien ne s'allume tout seul, ici... tu y réfléchiras...",
            humeur: 'douce',
        },
        { personnage: 'systeme', texte: "FIN DE L'ÉCHO", humeur: 'alerte' },
    ],

    apres_cosmos: [
        {
            personnage: 'systeme',
            texte: 'SIGNAL FAIBLE. DISTANCE : TRÈS COURTE.',
            humeur: 'neutre',
        },
        {
            personnage: 'vera',
            texte: "...je vois ta petite lumière, d'ici... surtout, ne l'éteins pas...",
            humeur: 'inquiete',
        },
        { personnage: 'systeme', texte: 'SIGNAL PERDU', humeur: 'alerte' },
    ],

    apres_vide: [
        { personnage: 'systeme', texte: 'SILENCE. DURÉE : INDÉTERMINÉE.', humeur: 'alerte' },
        {
            personnage: 'vera',
            texte: "...si tu trouves une ligne avec un trou, ne la bouche pas... je t'expliquerai... c'est idiot, mais j'y tiens...",
            humeur: 'glitch',
        },
        { personnage: 'systeme', texte: 'REPRISE DU BRUIT DE FOND', humeur: 'alerte' },
    ],

    apres_miroir: [
        { personnage: 'systeme', texte: 'REFLET INSTABLE SUR LE CANAL 9', humeur: 'alerte' },
        {
            personnage: 'vera',
            texte: "...tu as entendu ce qu'elle entend... ne garde pas tout ça pour toi, Robo... moi, je l'ai fait, et regarde où je suis...",
            humeur: 'inquiete',
        },
        { personnage: 'systeme', texte: 'IMAGE INVERSÉE', humeur: 'alerte' },
    ],

    apres_trame: [
        { personnage: 'systeme', texte: 'SIGNAL CLAIR. DISTANCE : ZÉRO.', humeur: 'neutre' },
        {
            personnage: 'vera',
            texte: "Tu es venu jusqu'ici, et tu n'as rien bouché. Merci.",
            humeur: 'douce',
        },
        {
            personnage: 'vera',
            texte: "Va la voir, maintenant. Moi, je ne bouge pas. C'était une blague, Robo. Tu peux rire.",
            humeur: 'determinee',
        },
        { personnage: 'systeme', texte: 'RIRE ENREGISTRÉ', humeur: 'neutre' },
    ],

    apres_paradoxe: [
        { personnage: 'systeme', texte: 'ANOMALIE : DÉFAITE VOLONTAIRE', humeur: 'alerte' },
        {
            personnage: 'vera',
            texte: '...trois fois le même mur, exprès... tu fais ça depuis que tu es petit... enfin, depuis la semaine dernière...',
            humeur: 'douce',
        },
        { personnage: 'systeme', texte: 'BOUCLE FERMÉE', humeur: 'neutre' },
    ],
};

export const JOURNAUX_VERA_DIALOGUES = {
    journal_6: [
        { personnage: 'systeme', texte: 'TRANSMISSION 06. INTÉGRITÉ : 31 %.', humeur: 'alerte' },
        {
            personnage: 'vera',
            texte: '...et surtout, ne la détruis pas, il faut la com...',
            humeur: 'glitch',
        },
        {
            personnage: 'systeme',
            texte: 'SEGMENT MANQUANT. RECONSTRUCTION IMPOSSIBLE.',
            humeur: 'alerte',
        },
        {
            personnage: 'robo',
            texte: 'La combattre ? La comprendre ? La compléter ?',
            humeur: 'alerte',
        },
        {
            personnage: 'robo',
            texte: 'VERA, il faut vraiment que tu finisses tes phrases.',
            humeur: 'triste',
        },
    ],
};
