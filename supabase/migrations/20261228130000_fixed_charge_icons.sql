-- ─── Icône et couleur des charges fixes ────────────────────────────
-- Mêmes règles que pour les enveloppes (voir envelope_icons) : l'appli connaît la liste
-- des icônes. Elles s'affichent quand le nom de la charge ne cite aucune enseigne connue.
alter table public.fixed_charges
  add column icon text not null default 'receipt' check (icon ~ '^[a-z-]{1,30}$'),
  add column color text not null default 'green'
    check (color in ('amber', 'blue', 'pink', 'violet', 'green', 'gray', 'coral', 'lime'));

-- Les charges les plus courantes déjà créées reçoivent une icône parlante
update public.fixed_charges set icon = 'house' where name ilike '%loyer%';
update public.fixed_charges set icon = 'shield', color = 'blue' where name ilike '%assurance%';
