-- ─── Nouveau rôle : co-gestionnaire ────────────────────────────────
-- Postgres refuse d'utiliser une nouvelle valeur d'enum dans la même transaction
-- que celle qui l'ajoute : on l'ajoute seule ici, on s'en sert dans la migration suivante.
alter type public.member_role add value 'co_manager';
