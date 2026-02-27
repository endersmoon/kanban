import { Link } from 'react-router-dom'

export function AppLogo() {
  return (
    <Link
      to="/dashboard"
      className="flex items-center gap-2 text-foreground font-bold text-lg hover:opacity-80 transition-opacity"
    >
      <span className="flex size-7 items-center justify-center rounded bg-foreground text-background text-sm font-bold">
        K
      </span>
      <span>Kanban</span>
    </Link>
  )
}
