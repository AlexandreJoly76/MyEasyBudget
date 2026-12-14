-- Les enveloppes du foyer : Courses, Transport, Santé…
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  budget_cents integer check (budget_cents > 0), -- facultatif
  unique (household_id, name)
);

-- Les dépenses du foyer
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  category_id uuid not null references public.categories (id),
  amount_cents integer not null check (amount_cents > 0),
  note text check (char_length(note) <= 100), -- facultative
  spent_on date not null default (now() at time zone 'Europe/Paris')::date,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;
alter table public.expenses enable row level security;

-- Enveloppes : chaque membre gère celles de son foyer
create policy "categories: gestion dans son foyer"
  on public.categories for all
  to authenticated
  using (household_id = public.my_household_id())
  with check (household_id = public.my_household_id());

-- Dépenses : je vois celles de mon foyer
create policy "expenses: lecture dans son foyer"
  on public.expenses for select
  to authenticated
  using (household_id = public.my_household_id());

-- Dépenses : j'ajoute dans mon foyer, à mon nom, dans une de nos enveloppes
create policy "expenses: ajout dans son foyer"
  on public.expenses for insert
  to authenticated
  with check (
    household_id = public.my_household_id()
    and created_by = auth.uid()
    and category_id in (select id from public.categories)
  );