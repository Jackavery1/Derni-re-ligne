export const CUTSCENES_POST_MONDE_PROLOGUE = {
    monde_prologue: {
        scene: 'labo',
        lignes: [
            {
                personnage: 'robo',
                texte: 'Ça y est ! La grille tient. Et moi aussi !',
                humeur: 'content',
            },
            {
                personnage: 'robo',
                texte: "À la dernière, j'ai senti un petit « clic ». Mais à l'intérieur.",
                humeur: 'excite',
            },
            {
                personnage: 'robo',
                texte: "J'ai quelque chose qui ressemble à de la satisfaction. Ce n'est pas dans ma notice. Je le note, au cas où ça reviendrait.",
                humeur: 'neutre',
            },
        ],
    },

    monde_lave: {
        scene: 'seuil_brasier',
        lignes: [
            {
                personnage: 'robo',
                texte: "Traversé ! J'ai juste un pied un peu mou.",
                humeur: 'content',
            },
            {
                personnage: 'robo',
                texte: "C'est bizarre, plus j'avance et plus il fait chaud. Comme si quelqu'un soufflait sur les braises.",
                humeur: 'neutre',
            },
            { personnage: 'robo', texte: "Quelqu'un de très gros.", humeur: 'alerte' },
            { personnage: 'systeme', texte: 'JE CONFIRME : GROS.', humeur: 'alerte' },
        ],
    },

    monde_rouille: {
        scene: 'labo',
        lignes: [
            {
                personnage: 'narrateur',
                texte: "Quand Robo range la dernière pièce, une machine s'arrête. Puis une autre. Puis toutes.",
            },
            {
                personnage: 'robo',
                texte: "Elles attendaient juste que quelqu'un passe.",
                humeur: 'triste',
            },
            {
                personnage: 'robo',
                texte: 'VERA aussi a travaillé toute seule, pendant sept ans. Je me dépêche.',
                humeur: 'neutre',
            },
        ],
    },
};
