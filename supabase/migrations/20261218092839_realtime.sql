-- ─── Temps réel ────────────────────────────────────────────────────
-- Supabase Realtime n'envoie les changements que des tables inscrites dans la
-- « publication » supabase_realtime. On y inscrit les tables que l'appli affiche.
-- La RLS s'applique : on ne reçoit que les ajouts et modifications de son foyer.
alter publication supabase_realtime add table
  public.expenses,
  public.categories,
  public.salaries,
  public.fixed_charges,
  public.savings_withdrawals,
  public.period_closures,
  public.members,
  public.profiles;
