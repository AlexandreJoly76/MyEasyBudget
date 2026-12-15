-- Dépenses : je modifie les miennes, le gestionnaire modifie toutes celles du foyer
create policy "expenses: modification par l'auteur ou le gestionnaire"
  on public.expenses for update
  to authenticated
  using (
    household_id = public.my_household_id()
    and (created_by = auth.uid() or public.is_manager())
  )
  with check (category_id in (select id from public.categories));

-- On ne peut modifier que ces colonnes : le foyer et l'auteur d'une dépense ne changent jamais
revoke update on public.expenses from authenticated;
grant update (category_id, amount_cents, note, spent_on) on public.expenses to authenticated;
