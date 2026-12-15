-- Les retraits sur l'épargne du foyer : réparation, vacances…
-- L'épargne du foyer = ce qui a été versé aux clôtures − ces retraits.
create table public.savings_withdrawals (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 40),
  amount_cents integer not null check (amount_cents > 0),
  withdrawn_on date not null default current_date
);

alter table public.savings_withdrawals enable row level security;

-- Tout le foyer voit les retraits
create policy "savings_withdrawals: lecture dans son foyer"
  on public.savings_withdrawals for select
  to authenticated
  using (household_id = public.my_household_id());

-- Seul le gestionnaire ajoute et supprime les retraits
create policy "savings_withdrawals: gestion par le gestionnaire"
  on public.savings_withdrawals for all
  to authenticated
  using (household_id = public.my_household_id() and public.is_manager())
  with check (household_id = public.my_household_id() and public.is_manager());
