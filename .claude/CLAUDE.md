# MyEasyBudget

Application web (mobile d'abord) de budget partagé entre les membres d'un foyer.
React 19 + TypeScript + Vite, Tailwind 4, TanStack Query, React Router (mode déclaratif), Supabase (Auth + Postgres), déployée sur Vercel.
Les écrans (`/`, `/historique`, `/ajouter`, `/enveloppes`, `/epargne`, `/foyer`, `/cloture`, `/profil`) sont déclarés dans `src/App.tsx`.

## Principes de développement (obligatoires)

Les principes ci-dessous s'appliquent à toute écriture, modification ou relecture de code dans ce projet.
Avant de terminer, faire l'auto-évaluation (section 12), puis présenter le résumé demandé (section 13).

@PRINCIPES_DE_DEVELOPPEMENT.md

## Commandes

- `npm run dev` : serveur de développement
- `npm run lint` : oxlint
- `npx vitest run` : tests, une seule fois (`npm test` reste en mode watch)
- `npx vitest run src/lib/money.test.ts` : un seul fichier de tests
- `npm run build` : vérification des types + build
- `npx prettier --write <fichier>` : formatage

Vercel lance lint, tests et build avant chaque déploiement : les trois doivent passer.

Les variables d'environnement sont listées dans `.env.example`, à remplir dans `.env.local`.

## Vocabulaire métier

- **Foyer** (`households`) : une personne appartient à un seul foyer.
- **Gestionnaire / membre** (`manager` / `member`) : seul le gestionnaire invite et modifie le foyer.
- **Enveloppe** (`categories`) : catégorie de dépenses, avec un budget facultatif.
- **Période** : va du jour de référence du foyer (`reference_day`) à la veille du suivant, pas du 1er au 31. Toujours passer par `getPeriod`.

## Conventions

- Textes affichés, commentaires, tests et commits en français ; noms de variables, fonctions, tables et colonnes en anglais. L'interface tutoie l'utilisateur.
- Commits : `type(portée): description`, ex. `feat(depenses): permet de supprimer une dépense`.

### Montants et dates

- Les montants sont des entiers en **centimes** (`amount_cents`, `totalCents`), jamais des euros décimaux. Conversion et affichage avec `src/lib/money.ts`.
- Les jours sont des chaînes `"2026-12-05"`. Les formater avec `timeZone: 'UTC'`, sinon le jour peut se décaler.

### React et Supabase

- Lectures avec `useQuery`, clé de la forme `['expenses', householdId]`.
- Écritures : appel Supabase direct dans le composant, puis `refetch()` ou `invalidateQueries`.
- Toujours traiter `error` et l'afficher dans un élément `role="alert"`.
- Couleurs : utiliser les classes du thème (`bg-surface`, `text-muted`, `text-danger`…) définies dans `src/index.css`, qui gèrent le mode sombre.

### Base de données

- Ne jamais modifier une migration existante : en créer une avec `npx supabase migration new <nom>`.
- Toute nouvelle table active la RLS et définit ses policies avec `my_household_id()` et `is_manager()`. La sécurité repose sur la RLS, pas sur l'interface.
- Les fonctions `security definer` fixent `search_path = ''` ; celles appelées par l'app retirent l'accès à `public` et `anon`, puis l'accordent à `authenticated`.

## Avancement

L'état du projet, ce qui est provisoire et ce qui reste à faire sont suivis dans `.claude/AVANCEMENT.md`.
Le lire en début de session et le mettre à jour à la fin de chaque étape.
