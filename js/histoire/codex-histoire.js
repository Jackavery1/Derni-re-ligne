// Source d'export uniquement — le runtime charge data/codex-textes.json + codex-conditions.js.
// nouveaux biomes, boss, mondes caches, personnages.
// Ajoutees dynamiquement aux chapitres existants (mondes, chroniques).

export const CODEX_HISTOIRE = {
    // ============================================================
    // CHAPITRE "MONDES" — nouveaux biomes
    // ============================================================

    monde_rouille: {
        id: 'monde_rouille',
        chapitre: 'mondes',
        titre: 'LA ROUILLE',
        sousTitre: 'Ce qui Continue Sans Raison',
        icone: '⚙️',
        condition: (s) => (s.biomesJoues || new Set()).has('rouille'),
        conditionTexte: 'Jouer une partie dans La Rouille',
        illustration: 'dessinerIllustRouille',
        texte: [
            "Un atelier dont personne n'a coupé le courant. Les machines plient, soudent et rangent des pièces que plus personne ne commande.",
            "Quand un bloc attend trop longtemps, il rouille. Les machines aussi. Elles appellent ça « de l'expérience ».",
            "VERA passait leur dire bonjour. C'était le seul moment de la journée où elles s'arrêtaient toutes.",
            "TERMINAL : LEUR CONTRAT A EXPIRÉ. JE N'AI PAS OSÉ LEUR DIRE. ELLES ONT L'AIR OCCUPÉES.",
        ],
    },

    monde_eclipse: {
        id: 'monde_eclipse',
        chapitre: 'mondes',
        titre: "L'ÉCLIPSE",
        sousTitre: 'Le Monde Entre Deux États',
        icone: '🌗',
        condition: (s) => (s.biomesJoues || new Set()).has('eclipse'),
        conditionTexte: "Jouer une partie dans L'Éclipse",
        illustration: 'dessinerIllustEclipse',
        texte: [
            'En haut, il fait jour. En bas, il fait nuit. Au milieu, il y a une limite, et elle ne tient pas en place.',
            "Dans la lumière, les pièces prennent leur temps. Dans l'ombre, elles tombent comme si elles avaient oublié quelque chose sur le feu.",
            "Pile entre les deux, quelqu'un a laissé deux traces par terre : une petite, et une immense.",
            "« Je suis resté assis au milieu un moment. On y est bien. C'est ni l'un ni l'autre, comme moi le lundi. » (Robo)",
        ],
    },

    monde_vide: {
        id: 'monde_vide',
        chapitre: 'mondes',
        titre: 'LE VIDE',
        sousTitre: 'Ce qui Existait Avant',
        icone: '⬛',
        condition: (s) => (s.biomesJoues || new Set()).has('vide'),
        conditionTexte: 'Jouer une partie dans Le Vide',
        illustration: 'dessinerIllustVide',
        texte: [
            "Après la dernière étoile, la carte est blanche. Ce n'est pas un oubli : il n'y avait vraiment rien à dessiner.",
            "Les pièces posées ici s'effacent au bout de quelques secondes. Elles sont toujours là. Elles n'ont juste pas envie qu'on les regarde.",
            "C'est là que tombent les parties dont personne ne se souvient, même pas ceux qui les ont commencées.",
            "TERMINAL : J'AI TENTÉ UN INVENTAIRE. RÉSULTAT : « OUI, MAIS OÙ ? »",
        ],
    },

    monde_miroir_codex: {
        id: 'monde_miroir_codex',
        chapitre: 'mondes',
        titre: 'LE MIROIR',
        sousTitre: "Le Point de Vue de l'Autre",
        icone: '🪞',
        condition: (s) => (s.mondesHistoireCompletes ?? []).includes('monde_miroir'),
        conditionTexte: 'Compléter LE MIROIR',
        illustration: 'dessinerIllustMiroir',
        texte: [
            "Ce n'est pas un vrai monde. C'est la vue depuis la fenêtre de quelqu'un d'autre : tout ce que La Distorsion voit, du matin au soir.",
            'Les couleurs sont fausses, le haut est en bas, et des milliers de voix disent « tant pis » en même temps.',
            "Les règles, elles, n'ont pas changé. Une ligne pleine reste une ligne pleine, même la tête en bas.",
            "« J'y suis resté le temps d'une grille. Elle, elle y habite. Je n'arrête pas d'y penser. » (Robo)",
        ],
    },

    monde_trame_codex: {
        id: 'monde_trame_codex',
        chapitre: 'mondes',
        titre: 'LA TRAME PRIMORDIALE',
        sousTitre: 'Le Substrat de Tout',
        icone: '✦',
        condition: (s) => (s.mondesHistoireCompletes ?? []).includes('monde_trame'),
        conditionTexte: 'Compléter LA TRAME PRIMORDIALE',
        illustration: 'dessinerIllustTrame',
        texte: [
            "Sous tous les mondes, il y a la Trame. C'est elle qui tient les fils. Personne ne la voit, sauf quand elle craque.",
            "Elle n'a pas de forme à elle : elle essaie celle des autres, un peu de lave, un peu de neige, puis elle change d'avis.",
            "Au centre, il reste une seule ligne, avec un trou de trois cases. VERA aurait pu la boucher en deux secondes. Elle ne l'a jamais fait.",
            "« C'était leur fenêtre, à toutes les deux. On ne bouche pas une fenêtre. » (Robo)",
        ],
    },

    // ============================================================
    // CHAPITRE "CHRONIQUES" — boss et personnages
    // ============================================================

    chronique_vera: {
        id: 'chronique_vera',
        chapitre: 'chroniques',
        titre: 'VERA',
        sousTitre: 'Gardienne de la Trame, seule en poste',
        icone: '👩‍🔬',
        condition: (s) => (s.journauxHistoire ?? []).length >= 1,
        conditionTexte: 'Trouver le premier journal de VERA',
        illustration: 'dessinerIllustVera',
        texte: [
            'Il y avait un service entier pour ranger les parties abandonnées. Puis une moitié de service. Puis VERA.',
            'Elle est restée sept ans. Elle réparait le jour, lisait les dossiers le soir, à voix haute, et perdait ses affaires tout le temps.',
            "Comme il lui fallait de l'aide, elle a construit un robot. Trop vite, d'après elle. Très bien, d'après lui.",
            "TERMINAL : ELLE DIT « JE REVIENS » EN SORTANT. JE NOTE L'HEURE. C'EST UNE HABITUDE.",
        ],
    },

    chronique_distorsion: {
        id: 'chronique_distorsion',
        chapitre: 'chroniques',
        titre: 'LA DISTORSION',
        sousTitre: 'Des millions de « tant pis »',
        icone: '∞',
        condition: (s) => (s.bossHistoireVaincus ?? []).includes('distorsion'),
        conditionTexte: 'Affronter La Distorsion',
        illustration: 'dessinerIllustDistorsion',
        texte: [
            "Personne ne l'a fabriquée. Chaque partie abandonnée a laissé un petit morceau de quelqu'un, et un jour, tous les morceaux se sont mis à parler ensemble.",
            "Dans les rapports, on a écrit « panne ». C'était plus simple que d'écrire « elle ».",
            "Elle casse ce qu'elle serre, et elle serre ce qu'elle ne veut pas perdre. Après, elle s'excuse.",
            '« Elle chante la même chanson que moi. Un peu mieux. Ne lui dites pas. » (Robo)',
        ],
    },

    chronique_brasier: {
        id: 'chronique_brasier',
        chapitre: 'chroniques',
        titre: 'LE BRASIER PERPÉTUEL',
        sousTitre: 'Le Chauffage du Monde',
        icone: '🔥',
        condition: (s) => (s.bossHistoireVaincus ?? []).includes('brasier'),
        conditionTexte: 'Vaincre Le Brasier Perpétuel',
        illustration: 'dessinerIllustBrasier',
        texte: [
            "Il y a très longtemps, quelqu'un lui a dit de brûler. Personne n'est revenu lui dire que c'était bon, merci.",
            "Alors il a continué. Des siècles, sans une pause, en criant un peu, parce qu'à côté de lui on n'entend rien.",
            "Ses rangées de braise ne sont pas une attaque. C'est sa façon de demander si quelqu'un veut jouer.",
            "TERMINAL : HEURES SUPPLÉMENTAIRES NON PAYÉES : 6 132 000. JE N'AI PAS LE FORMULAIRE.",
        ],
    },

    chronique_sentinelle: {
        id: 'chronique_sentinelle',
        chapitre: 'chroniques',
        titre: 'LA SENTINELLE DES GLACES',
        sousTitre: 'Rien ne Bouge, Rien ne Casse',
        icone: '❄️',
        condition: (s) => (s.bossHistoireVaincus ?? []).includes('sentinelle'),
        conditionTexte: 'Vaincre La Sentinelle des Glaces',
        illustration: 'dessinerIllustSentinelle',
        texte: [
            "Son travail, c'était de protéger l'Arctique. Elle a commencé par les accidents. Puis les courants d'air. Puis les gens qui marchent.",
            "Elle gèle les colonnes pour éviter qu'une pièce y tombe. Zéro incident en plusieurs siècles, et zéro visiteur aussi.",
            "Sous sa glace, il y avait des fleurs. Elles attendaient, bien rangées, que quelqu'un ose faire fondre le règlement.",
            "« Elle en est à quarante et une. Elle leur a donné des matricules. Je crois que c'est de l'affection. » (Robo)",
        ],
    },

    chronique_archiviste: {
        id: 'chronique_archiviste',
        chapitre: 'chroniques',
        titre: "L'ARCHIVISTE CORROMPU",
        sousTitre: 'Celui qui Garde Tout',
        icone: '⚠',
        condition: (s) => (s.bossHistoireVaincus ?? []).includes('archiviste'),
        conditionTexte: "Vaincre L'Archiviste Corrompu",
        illustration: 'dessinerIllustArchiviste',
        texte: [
            "Il range tout, par ordre alphabétique, puis par ordre de tristesse. C'est à cause du deuxième classement qu'il ne laisse entrer personne.",
            "Il inverse vos commandes pour vous décourager gentiment. Il appelle ça « réorienter l'usager ».",
            "Dans ses rayons, il manque un seul dossier. Le numéro un. Il en parle très calmement, donc c'est grave.",
            "TERMINAL : NOUS AVONS CORRESPONDU PENDANT SEPT ANS. IL A CORRIGÉ CHAQUE LETTRE. J'EN AI GARDÉ UNE COPIE.",
        ],
    },

    chemins_caches: {
        id: 'chemins_caches',
        chapitre: 'chroniques',
        titre: 'CHEMINS CACHÉS',
        sousTitre: 'Indices pour les mondes secrets',
        icone: '🗝',
        condition: (s) => (s.bossHistoireVaincus ?? []).includes('archiviste'),
        conditionTexte: "Vaincre L'Archiviste Corrompu",
        illustration: 'dessinerIllustTroisFins',
        texte: [
            "Trois mondes ne sont pas sur la carte. Le Terminal jure qu'il n'est au courant de rien. Voici ce qu'il a laissé traîner.",
            "INDICE 1, LE MIROIR : dans CYBER, effacez 3 fois quatre lignes d'un coup, au total. Il faut aussi avoir vaincu l'Archiviste, avant ou après.",
            'INDICE 2, LA TRAME PRIMORDIALE : finissez le Miroir, trouvez les 9 transmissions, et battez tous les boss sans Continue (le premier, offert face à La Distorsion, ne compte pas). Puis, face à elle, remplissez la moitié du plateau et attendez 30 secondes sans rien effacer.',
            'INDICE 3, LE PARADOXE : une fois la fin secrète obtenue, retournez au Prologue et perdez. Exprès. Trois fois.',
            "Le compteur TRAME, en haut de la carte, dit où vous en êtes. TERMINAL : JE N'AI RIEN DIT.",
        ],
    },

    chronique_avantgarde: {
        id: 'chronique_avantgarde',
        chapitre: 'chroniques',
        titre: "L'AVANT-GARDE",
        sousTitre: 'La Portière',
        icone: '🌀',
        condition: (s) => (s.bossHistoireVaincus ?? []).includes('avantgarde'),
        conditionTexte: "Vaincre L'Avant-Garde",
        illustration: 'dessinerIllustAvantgarde',
        texte: [
            "L'Avant-Garde est le morceau de La Distorsion qui garde la porte. C'est aussi celui qui s'inquiète.",
            "Elle reprend les attaques de tous les autres, mais au ralenti, pour qu'on ait le temps d'apprendre. Elle dit que c'est une épreuve. C'est un cours particulier.",
            "Elle dit à tout le monde qu'il est en retard. Elle attend depuis si longtemps que c'est toujours vrai.",
            '« Elle m\'a transmis un message : "Elle dit bonjour." Je l\'ai rangé dans ma poche, à côté du post-it. » (Robo)',
        ],
    },

    chronique_fins: {
        id: 'chronique_fins',
        chapitre: 'chroniques',
        titre: 'LES TROIS RÉSOLUTIONS',
        sousTitre: 'Trois Façons de Ranger',
        icone: '◻',
        condition: (s) => (s.toutesFinHistoire ?? []).length >= 2,
        conditionTexte: 'Obtenir au moins deux fins différentes',
        illustration: 'dessinerIllustTroisFins',
        texte: [
            'Le Terminal a prévu trois fiches pour la fin. Il les a toutes remplies au crayon, au cas où.',
            "Dans la première, on gagne. C'est une vraie victoire, et elle laisse un drôle de silence.",
            'Dans la deuxième, on pose une question au lieu de poser la dernière pièce.',
            "Dans la troisième, il manque trois cases, et on est trois. TERMINAL : JE N'EN DIRAI PAS PLUS. J'AI DÉJÀ TROP CLIGNOTÉ.",
        ],
    },

    chronique_paradoxe: {
        id: 'chronique_paradoxe',
        chapitre: 'chroniques',
        titre: 'LE PARADOXE',
        sousTitre: 'Ce que la Trame se garde',
        icone: '∅',
        condition: (s) => (s.mondesHistoireCompletes ?? []).includes('monde_paradoxe'),
        conditionTexte: 'Atteindre LE PARADOXE',
        illustration: 'dessinerIllustVide',
        texte: [
            "Cet endroit n'est sur aucune carte, et le Terminal refuse d'en discuter. Il dit que ça lui donne le vertige.",
            "On y arrive en perdant trois fois de suite, exprès, à l'endroit où tout a commencé. Personne n'avait prévu qu'on ferait ça.",
            "VERA avait construit Robo pour tout terminer. Il a choisi de ne pas finir, pour voir. Elle n'a jamais été aussi fière.",
            "« J'ai laissé la ligne ouverte. Ça fait un courant d'air. C'est agréable. » (Robo)",
        ],
    },
};
