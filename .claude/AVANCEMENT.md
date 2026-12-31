# Avancement du projet

Fichier de suivi, mis à jour à la fin de chaque étape.
Il dit où on en est, ce qui est provisoire et ce qui reste à faire.

Dernière mise à jour : 2026-12-31

## Où on en est

Les étapes 1 à 71 sont terminées, commitées et poussées sur https://my-easy-budget.vercel.app.
Les 22 migrations sont appliquées sur Supabase.

L'installation de la PWA a été testée sur le téléphone de l'utilisateur le 2026-12-15.

La refonte « Nouvelle direction » est terminée : les 13 écrans de la maquette sont codés (étapes 42 à 54),
plus « Nouvelle enveloppe » (56), la nouvelle icône (57) et le choix clair / sombre (58).
Le dépôt est propre : tout est commité et poussé sur `main` (dernier commit : étape 71).
Prochaine étape : à choisir dans « À faire plus tard ».

À vérifier : le lien du mail de confirmation d'inscription ramène sur l'appli en ligne (`emailRedirectTo`,
Site URL et Redirect URLs réglées dans Supabase). Pas encore testé : limite d'envoi de mails atteinte.

Relecture complète du projet faite le 2026-12-15 selon les principes de développement :
corrections appliquées (ternaire imbriqué, erreur de copie silencieuse, `isManager` dans `App.tsx`).

## Reprendre une session

À lire en premier pour reprendre exactement là où on s'est arrêté.

### Comment on travaille

- **Rôle** : Claude est le mentor de l'utilisateur, en français, de façon pédagogique avec des mots simples
  et des exemples complets tirés du projet. On avance étape par étape, fichier par fichier, sans traîner.
  Claude relit, signale les erreurs en les illustrant et en les expliquant.
- **Style de code** : humain et lisible, pas de sur-factorisation (voir `PRINCIPES_DE_DEVELOPPEMENT.md`).
- **Déroulé d'une étape** (numérotées à la suite : la prochaine est la **72**) :
  1. Claude prépare l'étape dans une copie de travail hors du projet (`git archive HEAD` + lien vers
     `node_modules`), lance Prettier, lint, `npx vitest run` et `npm run build`, puis vérifie le rendu à
     390 × 844 en clair et en sombre.
  2. Claude présente l'étape : objectif, fichiers, choix techniques, vérifications, limites, quoi tester,
     et une **question de compréhension**.
  3. Il demande « Qui écrit les fichiers de l'étape N ? » : « Écris-les pour moi » ou « Je les tape ».
  4. Avant de copier, lancer `git status` et ne copier que les fichiers de l'étape : l'utilisateur modifie
     aussi le code de son côté. Une fois les fichiers dans le projet : vérifications relancées, ligne « Étape N en cours » dans ce
     fichier, puis « Je commite et je pousse l'étape N ? ».
  5. Au commit : ce fichier mis à jour (étapes 1 à N, ligne du tableau), commit `type(portée): description`
     en français, `git push origin main`.
- **Migrations** : Claude les écrit, l'utilisateur les applique lui-même avec `npx supabase db push`
  (mot de passe tapé dans son terminal, jamais dans le chat).
- **Sécurité** : jamais de secret (clé secrète Supabase, mot de passe de la base, jetons Vercel) dans le
  code, git ou le chat ; `.env.local` n'est jamais commité ni copié.

### La maquette

- Canevas de maquettes (artefact Claude, privé) : https://claude.ai/artifact/QZCcdvn7tMQwanWwNQfZVC,
  page « Nouvelle direction ». Dernière version : `1797599985-8f29`.
- Il contient les 13 écrans en clair et en sombre, « Nouvelle enveloppe » (clair et sombre) et la planche
  « L'icône de l'appli » (proposition F retenue).
- Les scripts qui ont généré ces planches et la démo avec de fausses données étaient dans le dossier
  temporaire de la session : ils peuvent avoir disparu. Pour vérifier un écran, `npm run dev` suffit
  (avec un compte de test) ; pour une nouvelle planche, la redessiner dans le canevas.
- L'icône se redessine à partir de `public/favicon.svg` (même dessin, coins arrondis en plus). Les PNG
  sont faits avec Chrome sans fenêtre (ImageMagick dessine mal les traits et les rotations).

### Questions de compréhension restées sans réponse

À reposer à l'utilisateur à la reprise, une ou deux à la fois :

1. À quoi sert `border-current` ?
2. Pourquoi utiliser `text-hero` à cet endroit ?
3. Pourquoi l'ordre des `if` compte dans `FixedChargeRow` ?
4. Que fait `!isChangingPassword` dans le `onClick` du Profil ?
5. À quoi sert `non-scaling-stroke` sur les dessins au trait ?
6. Étape 55 : pourquoi la limite « pas plus que le solde » ne vaut que pour les retraits ?
7. Étape 56 : sans `useEffect` ni requête, qu'est-ce qui redessine l'aperçu à chaque lettre tapée ?
8. Étape 57 : pourquoi une icône maskable à part plutôt qu'une seule icône réduite ?
9. Étape 58 : en « Automatique », pourquoi supprimer la clé du `localStorage` au lieu d'y écrire `'system'` ?
10. Étape 59 : pourquoi ne pas supprimer le contour avec `outline-none` ?
11. Étape 60 : Courses a 600 € de budget et 200 € dépensés ; combien retire `getEnvelopeCostCents`, et pourquoi pas 200 € ?
12. Étape 61 : pourquoi réduire la photo dans le téléphone avant l'envoi, plutôt que d'afficher l'originale en petit ?
13. Étape 62 : quand on tire la photo vers la droite, pourquoi soustraire le déplacement au centre au lieu de l'ajouter ?
14. Étape 63 : si on change sa photo dans le Profil, pourquoi change-t-elle aussi dans la liste des dépenses sans recharger la page ?
15. Étape 64 : dans la liste des enseignes, pourquoi « Uber Eats » est-il placé avant « Uber » ?
16. Étape 65 : pourquoi ranger les logos dans `public/brands/` plutôt que d'écrire leurs dessins dans `brands.ts` ?
17. Étape 66 : pourquoi « Free » écrit seul est-il reconnu, mais pas « Menu sugar free » ?
18. Étape 67 : « Claude » écrit seul affiche le logo, mais pas « Cadeau pour Claude » : quelle propriété de `brands.ts` permet ça ?
19. Étape 68 : pourquoi les colonnes `icon` et `color` ont-elles une valeur par défaut dans la migration ?
20. Étape 71 : pourquoi garder les doigts dans une `Map` rangée par `pointerId`, et plus une seule position ?

### Pistes pour la suite

Proposées à l'utilisateur, aucune choisie pour l'instant (détails dans « À faire plus tard ») :
dessiner puis coder la modification d'une charge fixe, archiver une enveloppe, liste des codes d'invitation.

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
| 34 | PWA : manifeste, icônes (192, 512 any + maskable, Apple 180), sans service worker |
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
| 60 | Accueil : le montant après enveloppes passe en grand, « Reste à ce jour » en petit ; une enveloppe coûte son budget, ou ses dépenses si elle le dépasse ou n'a pas de budget (`getEnvelopeCostCents`) |
| 61 | Photo de profil : recadrée au centre et réduite à 256 px dans le navigateur (`src/lib/photo.ts`), affichée par `Avatar` (Profil, en-tête, membres), sinon l'initiale |
| 62 | Cadrer sa photo de profil : `PhotoCropDialog`, déplacement au doigt et zoom, l'aperçu (`canvas`) est la photo enregistrée |
| 63 | Photo de profil à côté des noms (dernières dépenses, historique, salaires) : `MemberAvatar`, photos chargées une seule fois par `useMemberPhotos` |
| 64 | Logos des enseignes : 54 enseignes reconnues dans la note (`findBrand`, `src/lib/brands.ts`), logo devant la dépense (`ExpenseIcon`) et pendant la saisie |
| 65 | 53 logos français de plus (107 enseignes) : 11 de Simple Icons, 42 fichiers SVG dans `public/brands` ; « Canal+ » compris comme « Canal plus » |
| 66 | Charges fixes : logo de l'enseigne reconnue dans le nom, à la place de la case de calendrier ; 12 enseignes de plus (119) ; mots courants reconnus s'ils sont écrits seuls (`wholeText` : Free, Orange, Total, Canal) |
| 67 | Logos des IA et outils en ligne : 17 enseignes de plus (136), dont ChatGPT, Claude, Gemini, Mistral ; Claude et Mistral reconnus seuls ou avec un nom précis |
| 68 | Charges fixes : icône et couleur au choix quand le nom ne cite aucune enseigne (colonnes `icon` et `color`, `EnvelopeStylePicker` réutilisé), 7 icônes de plus, `BrandOrIcon` commun aux dépenses et aux charges, case de calendrier supprimée |
| 69 | Logo Apple reconnu dans toutes les notes (« apple », iCloud, App Store, iTunes) |
| 70 | Retours utilisateurs : bouton « Tourner » (quarts de tour) dans le cadrage de la photo (`getImageMove` traduit le geste du doigt), icône manette « Jeux vidéo » |
| 71 | Cadrage de la photo à deux doigts : tourner à l'angle voulu, zoomer et déplacer (`getTwoFingers`) ; barre « Angle » et bouton quart de tour |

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
- Logos demandés par l'utilisateur mais sans fichier libre : MAAF et Habitat 76. À ajouter s'il obtient le SVG et
  l'autorisation (un fichier dans `public/brands`, une ligne dans `brands.ts`).
- Charges fixes, limite : une charge en pause n'affiche plus son jour dans la liste.
- Logos, encore manquants : Macif, Matmut, GMF, MGEN, Basic-Fit, Suez, LCL, Caisse d'Épargne, Casino, Biocoop, Sephora, Cdiscount, Gifi, Quick, O'Tacos, Paul, Esso
  (pas de fichier libre utilisable trouvé). Les logos en longueur (Intermarché, AliExpress) sont peu lisibles en petit.
- Logos, limite : « action » affiche toujours le logo du magasin, même dans une autre phrase.
- Photo de profil, limites : la photo pivote autour du centre du rond, pas autour des doigts ; recadrer demande de rechoisir la photo.
  À vérifier : les gestes à un et deux doigts sur un vrai iPhone (testés seulement en simulation).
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
- Icône de l'appli (étape 57) : enveloppe claire sur le vert `#0B5E50`, jauge de budget, timbre jaune en
  euros et initiales « MEB » tracées au trait comme une adresse. Source : `public/favicon.svg`. La version
  maskable (`icon-maskable-512.png`) resserre le dessin à 80 % au centre. Sur iPhone, l'icône ne se met
  pas à jour toute seule : il faut retirer l'appli de l'écran d'accueil et la rajouter depuis Safari.
- Apparence : le choix clair / sombre est gardé sur l'appareil (`localStorage`), pas dans Supabase.
- Se connecter « à la place » d'un membre : idée abandonnée (risque pour les données des familles). Pour
  voir les données d'un membre : SQL Editor de Supabase, rôle `authenticated` + cet utilisateur.
- Créer un code d'invitation sans être gestionnaire : `insert` à la main dans `invitations` depuis le SQL
  Editor (rôle `postgres`), avec `created_by` = le gestionnaire du foyer (fait et testé le 2026-12-18).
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
- Accueil : le grand montant est celui d'après enveloppes, plus utile que le reste du jour ; il ne baisse que si une
  enveloppe est dépassée ou n'a pas de budget. La maquette montre encore l'ancien ordre.
- Photo de profil : gardée en texte (data URL JPEG) dans `profiles.photo`, pas dans Supabase Storage. Elle est très
  légère et profite de la RLS du profil ; Storage servira si on stocke un jour de grandes images.
- Photos des membres : jamais jointes aux dépenses (la même photo serait téléchargée à chaque ligne), toujours lues
  avec `MemberAvatar`.
- Ajouter un logo : chercher d'abord dans `simple-icons` (attention aux noms : Super U s'y appelle « Magasins U »), sinon
  sur Wikimedia Commons (vérifier « Public domain », le SVG doit avoir un `viewBox` et
  rester lisible sur fond blanc ; espacer les téléchargements, le site bloque vite) et le ranger dans `public/brands`.
  Subway, Decathlon, Canva, Lovable, ChatGPT, Copilot, Grok et Midjourney viennent de theSVG (licence MIT).
- Logos des enseignes : bibliothèque `simple-icons` (fichiers libres, mais marques déposées : affichés tels quels, pour
  désigner l'enseigne). Pas de service en ligne, qui saurait où le foyer dépense. L'enseigne n'est pas stockée : elle se
  déduit de la note. Netto est exclu (logo de l'enseigne allemande) ; les mots courants (boulanger, orange, Lydia)
  demandent un nom plus précis.
- Charges fixes : le logo reconnu passe avant l'icône choisie ; la case de calendrier de la maquette est abandonnée
  (le jour reste écrit sous le nom).
- Une période oubliée reste clôturable plus tard ; le gestionnaire peut corriger les chiffres avant et après la clôture.

## Questions ouvertes

- Aucune pour l'instant.
