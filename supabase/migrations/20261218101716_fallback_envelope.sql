-- ============================================================
-- Enveloppe de repli « Divers »
-- ============================================================
-- Une dépense ajoutée sans enveloppe va dans « Divers ». Si le foyer n'en a pas,
-- on la crée, avec un budget de 100 €. Un simple membre n'a pas le droit de créer
-- une enveloppe (RLS) : cette fonction security definer le fait pour lui, mais
-- seulement celle-là, et seulement dans son propre foyer.
create function public.get_or_create_fallback_envelope()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_household_id uuid;
  v_envelope_id uuid;
begin
  v_household_id := public.my_household_id();
  if v_household_id is null then
    raise exception 'Tu dois faire partie d''un foyer.';
  end if;

  -- « Divers », « divers » ou « DIVERS » : on prend celle qui existe déjà
  select id into v_envelope_id
  from public.categories
  where household_id = v_household_id and lower(trim(name)) = 'divers'
  limit 1;

  if v_envelope_id is not null then
    return v_envelope_id;
  end if;

  insert into public.categories (household_id, name, budget_cents, icon, color)
  values (v_household_id, 'Divers', 10000, 'package', 'gray')
  -- Si un autre membre la crée à la même seconde, on ne plante pas…
  on conflict (household_id, name) do nothing
  returning id into v_envelope_id;

  -- … on relit simplement celle qu'il vient de créer
  if v_envelope_id is null then
    select id into v_envelope_id
    from public.categories
    where household_id = v_household_id and name = 'Divers';
  end if;

  return v_envelope_id;
end;
$$;

revoke execute on function public.get_or_create_fallback_envelope() from public, anon;
grant execute on function public.get_or_create_fallback_envelope() to authenticated;
