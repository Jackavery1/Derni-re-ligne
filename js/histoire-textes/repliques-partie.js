/** Petites phrases pendant une partie. Chaque entrée : [qui parle, texte]. */

/** @type {Record<string, ['robo' | 'systeme', string][]>} */
export const REPLIQUES_PARTIE = {
    debut: [
        ['robo', "C'est parti ! Enfin, ça tombe."],
        ['robo', 'Je suis prêt. Je crois. Oui.'],
        ['systeme', 'PARTIE OUVERTE. JE NOTE TOUT.'],
        ['robo', 'Bonjour, les blocs !'],
        ['systeme', 'BONNE CHANCE. FORMULE NON CONTRACTUELLE.'],
        ['robo', "J'ai rangé la grille. Elle était déjà vide, mais quand même."],
        ['systeme', "NOUVELLE PARTIE. L'ANCIENNE VOUS EMBRASSE."],
        ['robo', "Prêt ? Moi, j'ai déjà un bloc préféré."],
    ],
    quadruple: [
        ['robo', "Quatre d'un coup ! Tu as vu ? Moi j'ai vu !"],
        ['systeme', "QUATRE LIGNES. JE N'AI RIEN À REDIRE. C'EST AGAÇANT."],
        ['robo', "J'applaudis. Mes mains flottent, ça fait peu de bruit."],
        ['systeme', 'PERFORMANCE SUSPECTE. FÉLICITATIONS.'],
        ['robo', 'Encore ! Enfin, si tu veux. Mais encore !'],
        ['robo', "Tu l'as fait exprès ? Dis que tu l'as fait exprès !"],
        ['systeme', "J'AI RECOMPTÉ. TOUJOURS QUATRE."],
    ],
    triple: [
        ['robo', 'Trois ! Presque quatre. Mais trois !'],
        ['systeme', 'TROIS LIGNES. IL EN RESTE UNE INFINITÉ.'],
        ['robo', 'Joli ! Je le raconterai à VERA.'],
        ['systeme', 'TROIS. JE METTAIS DÉJÀ LES GUIRLANDES POUR QUATRE.'],
        ['robo', "Trois d'un coup ! Le quatrième regarde ailleurs, il est gêné."],
    ],
    combo: [
        ['robo', "Tu t'arrêtes plus !"],
        ['systeme', 'ENCHAÎNEMENT DÉTECTÉ. JE CHERCHE LE FORMULAIRE.'],
        ['robo', "C'est comme une chanson, mais avec des blocs."],
        ['systeme', "CONTINUEZ. CECI N'EST PAS UN ENCOURAGEMENT."],
        ['robo', 'Encore une ! Et encore une ! Et... pardon, je compte à voix haute.'],
        ['systeme', "CADENCE INHABITUELLE. JE DESSERRE MA CRAVATE. JE N'AI PAS DE CRAVATE."],
    ],
    trou: [
        ['robo', "Oh, un trou. C'est pas grave. On l'aime quand même."],
        ['systeme', 'UN VIDE A ÉTÉ CRÉÉ. JE LUI OUVRE UN DOSSIER.'],
        ['robo', "Moi aussi, j'ai une case qui manque."],
        ['systeme', 'CHOIX AUDACIEUX. AUTRE MOT POUR « ERREUR ».'],
        ['robo', "On dira que c'était une fenêtre."],
        ['systeme', "JE N'AI RIEN VU. J'AI TOUT ENREGISTRÉ."],
        ['robo', 'Un trou ! On pourrait y mettre une plante.'],
        ['systeme', 'NOUVEAU TROU. JE LE RANGE AVEC LES AUTRES.'],
        ['robo', 'VERA en a gardé un pendant sept ans. Tu as le temps.'],
    ],
    danger: [
        ['robo', "C'est haut. C'est très haut. Je ne regarde pas."],
        ['systeme', 'RÈGLE N° 1 : NE PAS PANIQUER. JE LA RELIS.'],
        ['robo', 'Respire. Moi je peux pas, alors fais-le pour deux.'],
        ['systeme', 'LE PLAFOND SIGNALE UNE PRÉSENCE.'],
        ['robo', 'Je ne dis rien. Je serre juste très fort mon antenne.'],
        ['systeme', 'IL RESTE DE LA PLACE. PEU. MAIS ELLE EST TRÈS BIEN.'],
    ],
    sauve: [
        ['robo', "On est encore là ! J'avais juste un peu très peur."],
        ['systeme', 'SITUATION RÉTABLIE. JE REPLIE LE CONSTAT.'],
        ['robo', "Je savais qu'on y arriverait. Je mens mal."],
        ['systeme', 'PLAFOND LIBÉRÉ. IL VOUS REMERCIE.'],
        ['robo', "Ouf. J'avais commencé un discours d'adieu. Il était trop long."],
    ],
    montee: [
        ['robo', 'Tu entends ? Ça monte.'],
        ['systeme', 'LA MUSIQUE PRÉPARE QUELQUE CHOSE.'],
        ['robo', "Ça monte... J'ai l'antenne qui frétille."],
        ['systeme', "HAUSSE DE TENSION. CE N'EST PAS UNE PANNE, CETTE FOIS."],
    ],
    refrain: [
        ['robo', "Le refrain ! C'est mon passage préféré !"],
        ['systeme', "POINTS DOUBLÉS. TENSION DOUBLÉE. C'EST ÉQUITABLE."],
        ['robo', 'Je danse. Ça ne se voit pas, mais je danse.'],
        ['systeme', 'MES VENTILATEURS SONT EN RYTHME. COÏNCIDENCE.'],
        ['robo', "C'est maintenant ! Vas-y ! Enfin, si tu veux !"],
    ],
    pont: [
        ['robo', 'Ah, ça se calme. Bonjour, le calme.'],
        ['systeme', 'ACCALMIE. DURÉE NON GARANTIE.'],
        ['robo', 'On en profite pour ranger ?'],
        ['systeme', "LA MUSIQUE BAISSE. PROFITEZ-EN POUR AVOIR L'AIR SEREIN."],
        ['robo', 'Souffle un coup. Je surveille les blocs.'],
    ],
    mission: [
        ['robo', 'Encore un petit peu, et on referme le dossier !'],
        ['systeme', "LE DOSSIER AVANCE. C'EST INHABITUEL."],
        ['robo', "Quelqu'un attendait ça depuis longtemps."],
        ['systeme', "ENCORE UN EFFORT. J'AI DÉJÀ SORTI LE TAMPON."],
    ],
    etape: [
        ['robo', 'Une étape de moins ! Ou une de plus. Je compte dans les deux sens.'],
        ['systeme', 'GRILLE VIDÉE. NE VOUS HABITUEZ PAS À CE CONFORT.'],
        ['robo', 'On garde le même monde, mais en plus propre.'],
        ['systeme', 'ÉTAPE VALIDÉE. TAMPON APPLIQUÉ. DE TRAVERS, MAIS APPLIQUÉ.'],
        ['robo', "Si on tombe maintenant, on reprend ici. J'ai demandé au Terminal."],
        ['systeme', "J'AI NOTÉ OÙ VOUS EN ÊTES. PAR PRUDENCE."],
    ],
    niveau: [
        ['robo', 'Plus vite ? Bon. Plus vite.'],
        ['systeme', "LA VITESSE AUGMENTE. JE N'Y SUIS POUR RIEN."],
        ['robo', 'Les blocs sont pressés. Ils ont peut-être un train.'],
        ['systeme', 'NIVEAU SUPÉRIEUR. LA GRAVITÉ FAIT DES HEURES SUPPLÉMENTAIRES.'],
    ],
};

/** Phrase dite quand la mission d'un monde est accomplie. */
/** @type {Record<string, ['robo' | 'systeme', string]>} */
export const REPLIQUES_DOSSIERS = {
    monde_lave: ['robo', "On a fini la partie de quelqu'un. Il ne le sait pas encore."],
    monde_rouille: ['systeme', 'LIGNES PARFAITEMENT DROITES. ODETTE AURAIT APPROUVÉ.'],
    monde_ocean: ['robo', 'Yann a de nouveau du réseau. En quelque sorte.'],
    monde_foret: ['robo', 'Trois lignes pour Nino ! Il peut aller manger.'],
    monde_glace: ['systeme', 'BORIS PEUT RENTRER CHEZ LUI. LA PORTE EST GARDÉE.'],
    monde_desert: ['robo', "La ligne de Samira ! C'était pas nul du tout."],
    monde_eclipse: ['robo', 'Ils ont joué chacun leur tour. On a fait pareil.'],
    monde_cyber: ['systeme', 'LA RÉUNION DE KENZA EST TERMINÉE. ELLE ÉTAIT INUTILE.'],
    monde_fuochi: ['robo', "Le bouquet final ! Il l'aura eu, son bouquet final."],
    monde_cosmos: ['systeme', 'PASSAGERS : VOUS ÊTES ARRIVÉS.'],
    monde_vide: ['robo', "Il n'avait pas mis son nom. On l'a finie quand même."],
    monde_miroir: ['systeme', 'ÉGALITÉ PARFAITE. LES DEUX SŒURS ONT GAGNÉ.'],
};

/** Phrase du Terminal sur l'image à partager. */
export const PHRASES_PARTAGE = {
    victoire: [
        'VICTOIRE CONSTATÉE. JE DEMANDE UNE CONTRE-EXPERTISE.',
        'PARTIE TERMINÉE. POUR DE VRAI, CETTE FOIS.',
        "JE N'AI RIEN À SIGNALER. C'EST TRÈS SUSPECT.",
        'JE SUIS FIER. ERREUR DE FRAPPE. JE LA LAISSE.',
    ],
    record: [
        "NOUVEAU RECORD. JE N'AI PLUS D'ENCRE POUR LES CONFETTIS.",
        "RECORD BATTU. L'ANCIEN VOUS SALUE, UN PEU VEXÉ.",
    ],
    defaite: [
        "MOTIF D'ABANDON : LE PLAFOND.",
        'LES BLOCS ONT GAGNÉ. ILS NE SAVENT PAS QUOI EN FAIRE.',
        'PARTIE CLASSÉE SOUS « PRESQUE ».',
        'DERNIÈRES PAROLES : « NON. NON NON NON. »',
        "CE N'EST PAS UNE DÉFAITE. C'EST UN DOSSIER OUVERT.",
    ],
};
