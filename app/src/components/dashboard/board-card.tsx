import { Link } from 'react-router-dom'
import type { Board } from '@/lib/app-types'

const DEFAULT_COLOR = '#0079bf'

interface BoardCardProps {
  board: Board
}

export function BoardCard({ board }: BoardCardProps) {
  const bgColor = board.background_color ?? DEFAULT_COLOR

  return (
    <Link
      to={`/boards/${board.id}`}
      className="group relative flex h-24 w-full items-end rounded-lg p-3 transition-all hover:brightness-90 shadow-sm hover:shadow-md"
      style={{ backgroundColor: bgColor }}
    >
      <span className="text-sm font-semibold text-foreground">{board.name}</span>
    </Link>
  )
}
