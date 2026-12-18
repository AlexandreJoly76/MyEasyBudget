# Avancement du projet

Fichier de suivi, mis à jour à la fin de chaque étape.
Il dit où on en est, ce qui est provisoire et ce qui reste à faire.

Dernière mise à jour : 2026-12-15

## Où on en est

Les étapes 1 à 59 sont terminées, commitées et poussées sur https://my-easy-budget.vercel.app.
Les 20 migrations sont appliquées sur Supabase.

L'installation de la PWA a été testée sur le téléphone de l'utilisateur le 2026-12-15.

**Refonte visuelle en cours** (direction validée dans la maquette, page « Nouvelle direction » : vert
actuel, Young Serif pour titres et montants, Onest pour le texte, coins de 8 px, enveloppe et tampon
sur l'accueil). Plan : 42 polices et coins, 43 accueil, 44 enveloppes en cartes, 45 nouvelle dépense,
46 finitions (bouton « + » jaune, titres).

La refonte visuelle (étapes 42 à 46) est terminée.

Maquette « Nouvelle direction » validée le 18 déc. 2026 pour les 13 écrans (canevas, page « Nouvelle direction »).
Les 13 écrans sont codés comme sur la maquette (étapes 47 à 54) : la refonte « Nouvelle direction » est terminée.
Prochaine étape : à choisir dans « À faire plus tard ».

À vérifier : le lien du mail de confirmation d'inscription ramène sur l'appli en ligne (`emailRedirectTo`,
Site URL et Redirect URLs réglées dans Supabase). Pas encore testé : limite d'envoi de mails atteinte.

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
| 26 | Rappel « Confirme ton salaire » sur l'accueil |
| 27 | Clôture des périodes : bilan figé, épargne versée, périodes oubliées clôturables, chiffres corrigeables par le gestionnaire |
| 28 | Compte épargne : solde calculé, historique des clôtures et des retraits, retraits par le gestionnaire |
| 29 | Modifier une dépense (auteur ou gestionnaire) et choisir sa date à l'ajout |
| 30 | Gérer les enveloppes : créer, renommer, supprimer, budget facultatif (gestionnaire) |
| 31 | Fenêtre de confirmation `ConfirmDialog` à la place de `window.confirm` |
| 32 | Historique des dépenses : par jour, filtres période / enveloppe / personne, ligne partagée `ExpenseRow` |
| 33 | Mot de passe oublié : lien par mail, écran « Nouveau mot de passe » (`PASSWORD_RECOVERY`) |
| 34 | PWA : manifeste, icônes « MEB » (192, 512 any + maskable, Apple 180), sans service worker |
| 35 | Page Profil : pseudo (`display_name` seule colonne modifiable), compte, changement de mot de passe, pastille dans l'en-tête |
| 36 | Codes d'invitation à usage unique (`used_by`, `used_at`, `update … returning` dans `join_household`) |
| 37 | Rôle co-gestionnaire : mêmes droits que le gestionnaire sauf changer les rôles (`set_member_role`), carte « Membres du foyer » |
| 38 | Temps réel : 8 tables publiées, `useRealtimeRefresh` recharge l'affichage à chaque changement (testé : rôle appliqué instantanément) |
| 39 | Icônes des enveloppes : Phosphor duotone, icône et couleur choisies par le gestionnaire, affichées dans les enveloppes, le formulaire et les dépenses |
| 40 | Dépense sans enveloppe → « Divers », créée à 100 € si absente (`get_or_create_fallback_envelope`) |
| 41 | Charges fixes : modifier, mettre en pause (hors calculs), rattacher à une enveloppe (rangement, hors jauge) |
| 42 | Refonte, bases : polices Young Serif (titres, montants) et Onest, coins de 8 px partout |
| 43 | Refonte, accueil : carte en enveloppe (rabat, tampon des jours restants), rappels regroupés dans une liste « À faire » |
| 44 | Refonte, enveloppes : total de la période, grille de cartes avec rabat dans la couleur de l'enveloppe |
| 45 | Refonte, nouvelle dépense : grand montant, pastilles colorées, phrase « Il restera … » dans l'enveloppe choisie |
| 46 | Refonte, finitions : bouton « + » jaune (`on-stamp`), titres Épargne, Foyer et Clôtures |
| 47 | Accueil aligné sur la maquette : enveloppes à surveiller (`useEnvelopes`, `pickEnvelopesToWatch`), 5 dernières dépenses sans boutons, en-tête et rappels |
| 48 | Icônes au trait, titre de l'écran dans l'en-tête, Enveloppes et Nouvelle dépense alignées sur la maquette |
| 49 | Historique de la maquette : filtres en pastilles (`FilterChip`), jours en toutes lettres, dépense touchée qui s'ouvre sur Modifier / Supprimer |
| 50 | Épargne de la maquette : enveloppe scellée avec cachet, lien vers les clôtures, mouvements fléchés (`SavingsMovementRow`), formulaire de retrait avec phrase d'aide |
| 51 | Clôtures de la maquette : périodes dans une carte avec tampon (`ClosedStamp`), carnet de chiffres (`LedgerField`), enveloppe verte avec Tout / La moitié / Rien, bouton jaune qui annonce le montant |
| 52 | Foyer de la maquette : salaire confirmé en deux boutons (« c'est ça » / « Autre montant »), cases de calendrier des charges (`DebitDayTile`), ligne touchée pour modifier, « Nouvelle charge » en pointillés, initiales des membres, code d'invitation encadré |
| 53 | Profil de la maquette : initiale en grand, carte du pseudo avec bouton en contour, « Changer mon mot de passe » qui déplie le formulaire, déconnexion en bouton rouge, rond de profil caché sur `/profil` |
| 54 | Connexion et Rejoindre de la maquette : grande enveloppe avec timbre, carte du code avec rabat, « ou » entre deux traits, « Créer le foyer » en contour, déconnexion discrète |
| 55 | Versement libre sur l'épargne : table `savings_deposits` (RLS, temps réel), onglets Verser / Retirer, versements en vert dans les mouvements, suppression confirmée |
| 56 | « Nouvelle enveloppe » de la maquette : aperçu en direct (`EnvelopePreview`), bouton qui nomme l'enveloppe, icônes en ronds sur 7 colonnes et couleurs sur une ligne (sélecteur partagé avec la modification) |
| 57 | Nouvelle icône de l'appli (enveloppe, jauge, timbre en euros, initiales MEB) : favicon, PNG 192/512, icône Apple et version maskable à part pour Android |
| 58 | Choix de l'apparence dans le Profil (Automatique, Clair, Sombre), gardé dans `localStorage` : le sombre dépend de `data-theme` sur `<html>`, posé par un script de `index.html` puis par `src/lib/theme.ts` |
| 59 | Historique : le contour de focus des filtres n'est plus coupé par la ligne qui défile (`py-1`, `mt-3` pour ne rien décaler) |

## Provisoire

Rien de provisoire pour l'instant.

## À faire plus tard

- Épargne, limites : « pas plus que le solde » n'est vérifié que par l'écran ; le solde peut devenir négatif
  si une clôture est corrigée à la baisse ou un versement supprimé après un retrait ; un retrait se supprime mais ne se modifie pas.
- Clôture, limite : pas d'historique des montants des charges fixes ; une période clôturée en retard
  propose les montants actuels, que le gestionnaire corrige à la main si besoin.
- Le gestionnaire peut décaler le début d'une période sans changer le jour de référence.
- Invitations : liste des codes du gestionnaire (en attente, utilisé par qui), avec `used_by`/`used_at`.
- Dépenses, limite : modifier une dépense d'une période clôturée ne change pas sa clôture.
- Enveloppes, limite : une enveloppe qui contient des dépenses ne se supprime pas (pas d'archivage).
- Historique, suite : recherche dans les notes ; un ancien membre n'apparaît pas dans le filtre « Personne ».
- Mot de passe oublié : recharger la page pendant « Nouveau mot de passe » ramène à l'accueil
  sans changement.
- Profil : changer son adresse mail (demande un SMTP personnalisé pour le mail de confirmation).
- Mails : brancher un service d'envoi (Custom SMTP) ; le service de test de Supabase n'envoie que 2 à 3 mails
  par heure, et seulement aux membres de l'équipe Supabase.
- Foyer, écart avec la maquette : la carte du revenu n'affiche pas « À confirmer » pour un membre
  sans salaire (il faudrait lire aussi la liste des membres).
- Clôture, écart avec la maquette : le montant épargné part de « Rien » et pas de « Tout », pour éviter
  d'épargner par accident.
- Maquette : dessiner la modification d'une charge fixe ; la modification d'une enveloppe reprend « Nouvelle enveloppe », sans aperçu.
- Types Supabase générés.
- Quand le compte GitHub sera débloqué : remettre `.github/workflows/ci.yml` et `git.deploymentEnabled: false`.

## Décisions prises

- Tous les salaires sont visibles par tout le foyer ; chacun ne modifie que le sien.
- Une dépense se supprime par son auteur ou par le gestionnaire.
- Charges fixes : tout le foyer les voit, seul le gestionnaire les ajoute, modifie et supprime.
- Enveloppes et budgets : tout le foyer les voit, seul le gestionnaire les gère ; chaque membre ajoute ses dépenses.
- Les dépenses sont rattachées à un jour (`spent_on`), pas à une période : la période se calcule.
- Les chiffres d'une période sont figés à sa clôture (table `period_closures`), au lieu de copier les charges fixes dans chaque période.
- Le solde de l'épargne n'est pas stocké : il se calcule (versements des clôtures − retraits).
- Icône de l'appli « MEB » : Inter Black blanc, E menthe `#8ce8cd`, pousse pleine menthe au-dessus du E,
  dégradé `#16927a` → `#073f35`, lettres dans les 300 px centraux (zone sûre maskable). Dessinée sur un
  canvas (pas de SVG source : le texte dépend de la police). Le favicon reste la pousse seule.
- Rôles : `is_manager()` signifie « peut gérer le foyer » (gestionnaire ou co-gestionnaire). Les actions
  réservées au seul gestionnaire (changer les rôles, plus tard supprimer le foyer) vérifient `role = 'manager'`.
- Icônes des enveloppes : la base stocke un nom (`icon`, `color`), l'appli le traduit via
  `src/lib/envelopeStyle.ts` (repli « package » gris). Couleurs prises dans la palette Tailwind, écrites en entier.
- Charge fixe rattachée à une enveloppe : rangement seulement, elle ne compte pas dans la jauge de
  l'enveloppe (sinon elle serait comptée deux fois dans le minimum économisable).
- Young Serif n'a qu'une graisse : jamais `font-bold` avec `font-title`, sinon le navigateur fabrique un faux gras.
- PWA sans service worker : les données sont chez Supabase (pas d'usage hors ligne) et un cache risquerait
  de garder une ancienne version après un déploiement.
- Les confirmations passent par `ConfirmDialog`, jamais par `window.confirm`.
- Une période oubliée reste clôturable plus tard ; le gestionnaire peut corriger les chiffres avant et après la clôture.

## Questions ouvertes

- Aucune pour l'instant.
