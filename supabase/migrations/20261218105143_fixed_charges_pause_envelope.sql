-- ─── Charges fixes : mise en pause et rattachement à une enveloppe ──
alter table public.fixed_charges
  -- En pause : la charge reste dans la liste mais ne compte plus dans les calculs
  add column is_paused boolean not null default false,
  -- Facultatif, pour le rangement : la charge s'affiche sous cette enveloppe.
  -- Si l'enveloppe est supprimée, la charge reste, sans enveloppe.
  add column category_id uuid references public.categories (id) on delete set null;

-- On réécrit la règle de gestion pour vérifier aussi l'enveloppe choisie :
-- elle doit appartenir au foyer. « select id from categories » ne renvoie que
-- les enveloppes de son foyer, grâce à la RLS de categories (comme pour les dépenses).
drop policy "fixed_charges: gestion par le gestionnaire" on public.fixed_charges;

create policy "fixed_charges: gestion par le gestionnaire"
  on public.fixed_charges for all
  to authenticated
  using (household_id = public.my_household_id() and public.is_manager())
  with check (
    household_id = public.my_household_id()
    and public.is_manager()
    and (category_id is null or category_id in (select id from public.categories))
  );
