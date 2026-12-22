# Écrire les dialogues

Les textes vivent dans `js/histoire-textes/*.js`. Après une modification : `npm run histoire:json`.

## Cinq règles

1. **On doit pouvoir le dire à voix haute.** Si une phrase sonne comme une affiche de film, on la
   refait.
2. **Une réplique, une idée.** Deux phrases courtes valent mieux qu'une longue. Maximum 220
   caractères (vérifié par `tests/histoire-textes.test.mjs`).
3. **Quelqu'un veut quelque chose.** Chaque scène a une demande simple : passer, savoir, rester,
   aider.
4. **L'émotion passe par un détail concret.** Une tasse, un post-it, des chaussettes en laine.
   Jamais « je ressens une tristesse infinie ».
5. **Pas de tiret long, pas de morale en fin de scène.** Une blague ou un silence suffit.

## Qui parle comment

| Personnage        | Voix                                                                | Exemple                                                    |
| ----------------- | ------------------------------------------------------------------- | ---------------------------------------------------------- |
| **ROBO**          | poli, littéral, enthousiaste. Prend tout au premier degré.          | « C'est un plan. C'est mon premier plan ! »                |
| **VERA**          | chaleureuse, drôle, se justifie, ne finit pas ses phrases.          | « Oui, à un trou. Il n'y a personne d'autre, ici. »        |
| **Brasier**       | crie en majuscules, seul depuis longtemps, content qu'on lui parle. | « On ne m'a jamais dit quand arrêter. »                    |
| **Sentinelle**    | règlement, vouvoiement. Tutoie une fois désarmée.                   | « ...Exact. Je corrige mon rapport. »                      |
| **Archiviste**    | bureaucrate vexé, formulaires, vouvoiement.                         | « Savez-vous combien de temps il faut pour la lettre M ? » |
| **Avant-Garde**   | entraîneuse, tutoie, phrases sèches et tendresse cachée.            | « Ceux qui se sentent prêts foncent. »                     |
| **La Distorsion** | plusieurs voix, fatiguée, a peur qu'on parte.                       | « Et si on la finit, et que vous partez ? »                |
| **Narrateur**     | rare. Décrit un geste, ne commente pas.                             | « Il ne note rien. »                                       |
| **Système**       | majuscules, constats absurdes.                                      | « TAILLE : OUI. »                                          |

## Le fil rouge

Au réveil de Robo, VERA disparaît au milieu d'une phrase : « Quand tu la verras, tu n'as qu'à... ».
Toute la campagne tourne autour de la fin manquante, « lui parler », que VERA donne seulement après
La Distorsion. Ne jamais la révéler avant.

Repères de temps : VERA a travaillé sept ans dans la Trame (jours 1 à 2 554), puis elle est partie
sept jours avant le réveil de Robo.
