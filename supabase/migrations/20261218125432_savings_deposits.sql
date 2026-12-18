-- Les versements libres sur l'épargne du foyer, hors clôture : prime, cadeau…
-- L'épargne du foyer = versements des clôtures + ces versements libres − les retraits.
create table public.savings_deposits (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 40),
  amount_cents integer not null check (amount_cents > 0),
  deposited_on date not null default current_date
);

alter table public.savings_deposits enable row level security;

-- Tout le foyer voit les versements
create policy "savings_deposits: lecture dans son foyer"
  on public.savings_deposits for select
  to authenticated
  using (household_id = public.my_household_id());

-- Seul le gestionnaire (ou le co-gestionnaire) ajoute et supprime les versements
create policy "savings_deposits: gestion par le gestionnaire"
  on public.savings_deposits for all
  to authenticated
  using (household_id = public.my_household_id() and public.is_manager())
  with check (household_id = public.my_household_id() and public.is_manager());

-- Les autres membres voient un nouveau versement sans recharger la page
alter publication supabase_realtime add table public.savings_deposits;
