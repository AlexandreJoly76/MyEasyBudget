-- La clôture d'une période : ses chiffres sont recopiés ici.
-- Changer ensuite le loyer ou un salaire ne modifie plus cette période ;
-- seul le gestionnaire peut corriger les chiffres à la main.
create table public.period_closures (
  household_id uuid not null references public.households (id) on delete cascade,
  period_start date not null, -- premier jour de la période clôturée
  income_cents integer not null check (income_cents >= 0),
  fixed_charges_cents integer not null check (fixed_charges_cents >= 0),
  expenses_cents integer not null check (expenses_cents >= 0),
  saved_cents integer not null check (saved_cents >= 0), -- versé à l'épargne
  closed_by uuid default auth.uid() references public.profiles (id) on delete set null,
  closed_at timestamptz not null default now(),
  primary key (household_id, period_start),
  -- On ne peut pas épargner plus que ce qui reste
  check (saved_cents <= greatest(income_cents - fixed_charges_cents - expenses_cents, 0))
);

alter table public.period_closures enable row level security;

-- Tout le foyer voit les clôtures
create policy "period_closures: lecture dans son foyer"
  on public.period_closures for select
  to authenticated
  using (household_id = public.my_household_id());

-- Seul le gestionnaire clôture, en son nom
create policy "period_closures: clôture par le gestionnaire"
  on public.period_closures for insert
  to authenticated
  with check (
    household_id = public.my_household_id()
    and public.is_manager()
    and closed_by = auth.uid()
  );

-- Seul le gestionnaire corrige une clôture (chiffres faux, oubli…).
-- Pas de policy delete : une période clôturée le reste.
create policy "period_closures: correction par le gestionnaire"
  on public.period_closures for update
  to authenticated
  using (household_id = public.my_household_id() and public.is_manager())
  with check (household_id = public.my_household_id() and public.is_manager());
