import { useNavigate, Link } from 'react-router-dom'
import { AppLogo } from '@/components/app-logo'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { supabase } from '@/lib/supabase/client'

export function GlobalNavbar() {
  const { user } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await supabase.auth.signOut()
    navigate('/sign-in', { replace: true })
  }

  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : '??'

  return (
    <nav className="flex h-11 shrink-0 items-center gap-4 bg-background px-4 border-b border-border">
      <AppLogo />
      <Link
        to="/dashboard"
        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Boards
      </Link>
      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground hover:bg-muted"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-muted text-foreground text-xs font-semibold">
                {initials}
              </span>
              <span className="hidden sm:block text-xs">{user?.email}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem disabled className="text-xs text-muted-foreground">
              {user?.email}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => void handleSignOut()}>
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  )
}
