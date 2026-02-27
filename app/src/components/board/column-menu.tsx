import { useState } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface ColumnMenuProps {
  onRename: () => void
  onMoveLeft: () => void
  onMoveRight: () => void
  onDelete: () => void
}

export function ColumnMenu({ onRename, onMoveLeft, onMoveRight, onDelete }: ColumnMenuProps) {
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="sm"
            variant="ghost"
            className="size-7 p-0 text-muted-foreground hover:text-foreground"
          >
            <MoreHorizontal className="size-4" />
            <span className="sr-only">Column menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={onRename} className="cursor-pointer">
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onMoveLeft} className="cursor-pointer">
            Move left
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onMoveRight} className="cursor-pointer">
            Move right
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive cursor-pointer"
            onSelect={() => setDeleteOpen(true)}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete column"
        description="Delete this column and all cards in it? This cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={onDelete}
      />
    </>
  )
}
