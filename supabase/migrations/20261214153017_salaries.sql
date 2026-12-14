-- Les salaires : un par membre et par période
create table public.salaries (
  household_id uuid not null references public.households (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  period_start date not null, -- premier jour de la période, ex. 2026-12-05
  amount_cents integer not null check (amount_cents > 0),
  primary key (household_id, user_id, period_start)
);

alter table public.salaries enable row level security;

-- Je vois tous les salaires de mon foyer
create policy "salaries: lecture dans son foyer"
  on public.salaries for select
  to authenticated
  using (household_id = public.my_household_id());

-- Je gère seulement MON salaire
create policy "salaries: gestion de son salaire"
  on public.salaries for all
  to authenticated
  using (household_id = public.my_household_id() and user_id = auth.uid())
  with check (household_id = public.my_household_id() and user_id = auth.uid());
