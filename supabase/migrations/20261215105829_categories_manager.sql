-- Enveloppes : tout le foyer les voit, seul le gestionnaire les gère
-- (avant, chaque membre pouvait les créer, les modifier et les supprimer)
drop policy "categories: gestion dans son foyer" on public.categories;

create policy "categories: lecture dans son foyer"
  on public.categories for select
  to authenticated
  using (household_id = public.my_household_id());

create policy "categories: gestion par le gestionnaire"
  on public.categories for all
  to authenticated
  using (household_id = public.my_household_id() and public.is_manager())
  with check (household_id = public.my_household_id() and public.is_manager());
