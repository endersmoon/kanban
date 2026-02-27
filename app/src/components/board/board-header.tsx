import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoreHorizontal } from 'lucide-react'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { BoardBackgroundPicker } from '@/components/board/board-background-picker'
import { PresenceAvatars } from '@/components/presence-avatars'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import type { Board } from '@/lib/app-types'

interface BoardHeaderProps {
  board: Board
  viewers: Array<{ id: string; name?: string }>
  onRenameBoard: (name: string) => void
  onDeleteBoard: () => void
  onChangeBackground: (color: string | null) => void
}

export function BoardHeader({
  board,
  viewers,
  onRenameBoard,
  onDeleteBoard,
  onChangeBackground,
}: BoardHeaderProps) {
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [nameDraft, setNameDraft] = useState(board.name)
  const [deleteOpen, setDeleteOpen] = useState(false)

  function handleSave() {
    const trimmed = nameDraft.trim()
    if (trimmed && trimmed !== board.name) {
      onRenameBoard(trimmed)
    }
    setEditing(false)
  }

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 px-4 bg-white backdrop-blur-sm">
      {editing ? (
        <Input
          autoFocus
          value={nameDraft}
          onChange={(e) => setNameDraft(e.target.value)}
          onBlur={handleSave}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave()
            if (e.key === 'Escape') {
              setNameDraft(board.name)
              setEditing(false)
            }
          }}
          className="h-8 w-48 bg-white/20  border-white/40 focus:bg-white/30"
        />
      ) : (
        <button
          onClick={() => {
            setNameDraft(board.name)
            setEditing(true)
          }}
          className="text-lg font-bold text-black rounded px-2 py-1 transition-colors"
        >
          {board.name}
        </button>
      )}

      <div className="ml-auto flex items-center gap-2">
        <PresenceAvatars viewers={viewers} />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              className="size-8 p-0 text-white hover:bg-white/10"
            >
              <MoreHorizontal className="size-4" />
              <span className="sr-only">Board menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <BoardBackgroundPicker
              trigger={
                <DropdownMenuItem
                  onSelect={(e) => e.preventDefault()}
                  className="cursor-pointer"
                >
                  Change background
                </DropdownMenuItem>
              }
              currentColor={board.background_color}
              onSelect={onChangeBackground}
            />
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive cursor-pointer"
              onSelect={() => setDeleteOpen(true)}
            >
              Delete board
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete board"
        description="Delete this board and all its columns and cards? This cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          onDeleteBoard()
          navigate('/dashboard')
        }}
      />
    </header>
  )
}
