-- ============================================================
-- 1. Le co-gestionnaire a les mêmes droits que le gestionnaire
-- ============================================================
-- Toutes les policies « … par le gestionnaire » appellent is_manager().
-- En lui faisant accepter les deux rôles, on les ouvre toutes au co-gestionnaire
-- sans les réécrire une par une. is_manager() veut donc dire « peut gérer le foyer ».
create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.members
    where user_id = auth.uid() and role in ('manager', 'co_manager')
  )
$$;

-- ============================================================
-- 2. Changer le rôle d'un membre (gestionnaire uniquement)
-- ============================================================
-- La table members n'a aucune policy de modification : on passe par cette
-- fonction, qui vérifie chaque règle avant de toucher à quoi que ce soit.
create function public.set_member_role(p_user_id uuid, p_role public.member_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Seul le gestionnaire (pas le co-gestionnaire) distribue les rôles
  if not exists (
    select 1 from public.members where user_id = auth.uid() and role = 'manager'
  ) then
    raise exception 'Seul le gestionnaire peut changer les rôles.';
  end if;

  -- Il n'y a qu'un gestionnaire par foyer : on ne peut pas en nommer un autre
  if p_role = 'manager' then
    raise exception 'On ne peut nommer que des co-gestionnaires.';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'Tu ne peux pas changer ton propre rôle.';
  end if;

  update public.members
  set role = p_role
  where user_id = p_user_id
    and household_id = public.my_household_id();

  if not found then
    raise exception 'Cette personne ne fait pas partie de ton foyer.';
  end if;
end;
$$;

revoke execute on function public.set_member_role(uuid, public.member_role) from public, anon;
grant execute on function public.set_member_role(uuid, public.member_role) to authenticated;
