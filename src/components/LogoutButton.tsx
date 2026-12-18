import { supabase } from '../lib/supabase'

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => supabase.auth.signOut()}
      className="py-2 text-[15px] font-semibold text-muted"
    >
      Se déconnecter
    </button>
  )
}
