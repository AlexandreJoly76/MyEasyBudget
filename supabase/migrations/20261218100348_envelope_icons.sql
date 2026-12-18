-- ─── Icône et couleur des enveloppes ───────────────────────────────
-- icon : le nom d'une icône de la liste de l'appli (src/lib/envelopeStyle.ts).
-- On vérifie seulement sa forme : ajouter une icône à l'appli ne demandera pas
-- de migration, et une icône inconnue s'affiche comme « package ».
alter table public.categories
  add column icon text not null default 'package' check (icon ~ '^[a-z-]{1,30}$'),
  add column color text not null default 'gray'
    check (color in ('amber', 'blue', 'pink', 'violet', 'green', 'gray', 'coral', 'lime'));

-- Les enveloppes proposées déjà créées reçoivent leur icône
update public.categories set icon = 'shopping-cart', color = 'amber' where name = 'Courses';
update public.categories set icon = 'car', color = 'blue' where name = 'Transport';
update public.categories set icon = 'heartbeat', color = 'pink' where name = 'Santé';
update public.categories set icon = 'popcorn', color = 'violet' where name = 'Loisirs';
update public.categories set icon = 'house', color = 'green' where name = 'Maison';
