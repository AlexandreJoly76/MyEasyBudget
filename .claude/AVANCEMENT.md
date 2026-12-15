# Avancement du projet

Fichier de suivi, mis à jour à la fin de chaque étape.
Il dit où on en est, ce qui est provisoire et ce qui reste à faire.

Dernière mise à jour : 2026-12-15

## Où on en est

Les étapes 1 à 25 sont terminées, commitées, poussées et déployées sur https://my-easy-budget.vercel.app.
Les 8 migrations sont appliquées sur Supabase. Rien n'est en cours.

**Prochaine étape : à choisir** dans « À faire plus tard » (par exemple : « Confirme ton salaire » sur l'accueil,
la copie des charges fixes dans chaque période, ou le compte épargne).

Relecture complète du projet faite le 2026-12-15 selon les principes de développement :
corrections appliquées (ternaire imbriqué, erreur de copie silencieuse, `isManager` dans `App.tsx`).

## Étapes terminées

| Étape | Contenu |
| ----- | ------- |
| 1 à 5 | Vite + React + TypeScript, dépôt GitHub, Tailwind et thème, `SavingsCard`, `money.ts`, Prettier, Vitest |
| 6 | Déploiement Vercel (lint, tests et build lancés par `vercel.json`) |
| 7 et 8 | Supabase relié, CLI, tables `profiles`, `households`, `members` |
| 9 | RLS : `my_household_id()`, `is_manager()`, création automatique du profil |
| 10 | Écran de connexion et de création de compte |
| 11 | Invitations : `create_household`, `create_invitation`, `join_household` |
| 12 et 13 | TanStack Query, `useMembership` |
| 14 et 15 | Écran « Rejoins ton foyer », carte d'invitation (gestionnaire) |
| 16 | Tables `categories` et `expenses`, formulaire de dépense |
| 17 | Liste des 20 dernières dépenses du foyer |
| 18 | Suppression d'une dépense (auteur ou gestionnaire) |
| 19 | Période réelle du budget avec `getPeriod` |
| 20 | Salaires : chacun saisit le sien, tout le foyer les voit |
| 21 | Charges fixes : le gestionnaire les gère, tout le foyer les voit |
| 22 | Vrai montant économisable : `computeSavings` testé, carte recalculée après chaque saisie |
| 23 | « Confirme ton salaire » : propose le salaire de la période précédente |
| 24 | Enveloppes : jauges (orange à 75 %, rouge au-delà de 100 %), budgets fixés par le gestionnaire |
| 25 | Barre du bas et un écran par onglet (React Router), `rewrites` Vercel |

## Provisoire

- L'écran Épargne affiche « arrive bientôt » : le compte épargne (versements, retraits) n'existe pas encore.
- Les charges fixes comptent avec leur montant actuel dans chaque période, même passée :
  elles ne sont pas encore copiées dans les dépenses de chaque période (voir « À faire plus tard »).

## À faire plus tard

- Charges fixes, suite : ajouter l'enveloppe et « active », puis copier chaque charge dans les dépenses
  de la nouvelle période, pour qu'un changement de modèle ne modifie pas les périodes passées.
- Modifier une charge fixe (aujourd'hui : supprimer puis recréer).
- Afficher l'invitation « Confirme ton salaire » sur l'accueil : elle est aujourd'hui sur l'écran Foyer.
- Le gestionnaire peut décaler le début d'une période sans changer le jour de référence.
- Code d'invitation à usage unique : aujourd'hui il reste valable 7 jours pour plusieurs personnes.
- Modifier une dépense, choisir sa date.
- Empêcher le double-clic sur « Ajouter les enveloppes proposées » (erreur de doublon).
- Enveloppes, suite : retirer un budget, créer, renommer et supprimer une enveloppe ; vrai écran avec la navigation.
- Compte épargne : versements, retraits, historique (écran Épargne de la maquette).
- Historique des dépenses par jour avec filtres.
- Mot de passe oublié, types Supabase générés, temps réel, PWA.
- Quand le compte GitHub sera débloqué : remettre `.github/workflows/ci.yml` et `git.deploymentEnabled: false`.

## Décisions prises

- Tous les salaires sont visibles par tout le foyer ; chacun ne modifie que le sien.
- Une dépense se supprime par son auteur ou par le gestionnaire.
- Charges fixes : tout le foyer les voit, seul le gestionnaire les ajoute, modifie et supprime.
- Enveloppes et budgets : tout le foyer les voit, seul le gestionnaire les gère ; chaque membre ajoute ses dépenses.
- Les dépenses sont rattachées à un jour (`spent_on`), pas à une période : la période se calcule.

## Questions ouvertes

- Aucune pour l'instant.
