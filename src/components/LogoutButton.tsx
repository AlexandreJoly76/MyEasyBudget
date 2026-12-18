import { supabase } from '../lib/supabase'

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => supabase.auth.signOut()}
      className="mt-2 text-sm font-bold text-brand"
    >
      Se déconnecter
    </button>
  )
}
