# Avancement du projet

Fichier de suivi, mis à jour à la fin de chaque étape.
Il dit où on en est, ce qui est provisoire et ce qui reste à faire.

Dernière mise à jour : 2026-12-15

## Où on en est

Les étapes 1 à 20 sont terminées, commitées, poussées et déployées sur https://my-easy-budget.vercel.app.
Les 6 migrations sont appliquées sur Supabase. Rien n'est en cours.

**Prochaine étape : 21, les charges fixes**, puis le vrai calcul dans `SavingsCard`.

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

## Provisoire

- `SavingsCard` reçoit des montants écrits en dur dans `src/App.tsx` (2 268,80 € et 1 740 €).
  À remplacer à l'étape 21 par :
  - reste = salaires − charges fixes − dépenses de la période ;
  - minimum épargnable = salaires − charges fixes − total des budgets d'enveloppes.

## À faire plus tard

- Charges fixes : un modèle (nom, montant, jour de prélèvement, enveloppe) copié dans chaque nouvelle période.
- Proposer le salaire de la période précédente et afficher « Confirme ton salaire ».
- Le gestionnaire peut décaler le début d'une période sans changer le jour de référence.
- Code d'invitation à usage unique : aujourd'hui il reste valable 7 jours pour plusieurs personnes.
- Modifier une dépense, choisir sa date.
- Écran Enveloppes avec budgets et jauge (orange à 75 %, rouge au-delà de 100 %).
- Historique par jour avec filtres, barre du bas Accueil / Enveloppes / Épargne / Foyer.
- Mot de passe oublié, React Router, types Supabase générés, temps réel, PWA.
- Quand le compte GitHub sera débloqué : remettre `.github/workflows/ci.yml` et `git.deploymentEnabled: false`.

## Décisions prises

- Tous les salaires sont visibles par tout le foyer ; chacun ne modifie que le sien.
- Une dépense se supprime par son auteur ou par le gestionnaire.
- Les dépenses sont rattachées à un jour (`spent_on`), pas à une période : la période se calcule.

## Questions ouvertes

- Droits des membres sur les charges fixes et les enveloppes : à décider avant l'étape 21.
