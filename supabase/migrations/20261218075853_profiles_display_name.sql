-- ─── Profil : seule la colonne du pseudo est modifiable ────────────
-- La policy « profiles: modification de soi » laisse chacun modifier SA ligne,
-- mais toutes ses colonnes (created_at compris). On limite au pseudo,
-- comme on l'a fait pour les dépenses.
revoke update on public.profiles from authenticated, anon;
grant update (display_name) on public.profiles to authenticated;

-- Un pseudo fait uniquement d'espaces ne veut rien dire
alter table public.profiles
  add constraint profiles_display_name_not_blank check (btrim(display_name) <> '');
