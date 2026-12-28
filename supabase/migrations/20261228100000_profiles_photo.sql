-- Photo de profil, facultative. L'appli la réduit à 256 × 256 px avant l'envoi :
-- elle est assez légère pour tenir dans la ligne du profil, sous forme de texte
-- (« data:image/jpeg;base64,… »). Elle profite ainsi de la RLS déjà en place :
-- soi et son foyer la voient, chacun ne modifie que la sienne.
alter table public.profiles
  add column photo text
  constraint profiles_photo_small_jpeg check (
    photo like 'data:image/jpeg;base64,%' and length(photo) <= 100000
  );

-- Les colonnes modifiables sont listées une par une (voir profiles_display_name)
grant update (photo) on public.profiles to authenticated;
