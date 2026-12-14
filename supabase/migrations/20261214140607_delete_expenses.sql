-- Dépenses : je supprime les miennes, le gestionnaire supprime toutes celles du foyer
create policy "expenses: suppression par l'auteur ou le gestionnaire"
  on public.expenses for delete
  to authenticated
  using (
    household_id = public.my_household_id()
    and (created_by = auth.uid() or public.is_manager())
  );