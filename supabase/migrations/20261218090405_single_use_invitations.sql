-- ============================================================
-- Codes d'invitation à usage unique
-- ============================================================
-- Avant : un code restait valable 7 jours pour autant de personnes qu'on voulait.
-- Maintenant : le premier qui l'utilise le « consomme ».

alter table public.invitations
  add column used_by uuid references public.profiles (id) on delete set null,
  add column used_at timestamptz;

-- On remplace la fonction de l'étape 11 (create or replace garde ses droits d'exécution)
create or replace function public.join_household(p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_clean text;
  v_household_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Tu dois être connecté.';
  end if;

  if exists (select 1 from public.members where user_id = auth.uid()) then
    raise exception 'Tu fais déjà partie d''un foyer.';
  end if;

  -- "k7m 42q", "K7M42Q" ou "K7M-42Q" deviennent tous "K7M-42Q"
  v_clean := upper(regexp_replace(p_code, '[^A-Za-z0-9]', '', 'g'));
  v_clean := substr(v_clean, 1, 3) || '-' || substr(v_clean, 4, 3);

  -- On marque le code comme utilisé EN MÊME TEMPS qu'on le vérifie : une seule
  -- requête. Si deux personnes tapent le même code à la même seconde, Postgres
  -- les fait passer l'une après l'autre, et la seconde ne trouve plus de code libre.
  update public.invitations
  set used_by = auth.uid(), used_at = now()
  where code = v_clean and expires_at > now() and used_at is null
  returning household_id into v_household_id;

  if v_household_id is null then
    if exists (select 1 from public.invitations where code = v_clean and used_at is not null) then
      raise exception 'Ce code a déjà été utilisé. Demande-en un nouveau au gestionnaire.';
    end if;
    raise exception 'Code d''invitation invalide ou expiré.';
  end if;

  insert into public.members (user_id, household_id, role)
  values (auth.uid(), v_household_id, 'member');

  return v_household_id;
end;
$$;
