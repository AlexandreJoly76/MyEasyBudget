-- Les charges fixes du foyer : loyer, électricité, abonnements…
create table public.fixed_charges (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  amount_cents integer not null check (amount_cents > 0),
  debit_day integer not null check (debit_day between 1 and 31) -- jour du prélèvement
);

alter table public.fixed_charges enable row level security;

-- Tout le foyer voit les charges fixes
create policy "fixed_charges: lecture dans son foyer"
  on public.fixed_charges for select
  to authenticated
  using (household_id = public.my_household_id());

-- Seul le gestionnaire les ajoute, les modifie et les supprime
create policy "fixed_charges: gestion par le gestionnaire"
  on public.fixed_charges for all
  to authenticated
  using (household_id = public.my_household_id() and public.is_manager())
  with check (household_id = public.my_household_id() and public.is_manager());
