import { useState } from 'react'
import { Plus } from 'lucide-react'
import { PRESET_COLORS } from '@/components/board/board-background-picker'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const DEFAULT_COLOR = '#eff6ff'

interface CreateBoardDialogProps {
  onCreateBoard: (name: string, backgroundColor: string | null) => void
  isPending?: boolean
}

export function CreateBoardDialog({ onCreateBoard, isPending }: CreateBoardDialogProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [backgroundColor, setBackgroundColor] = useState<string | null>(DEFAULT_COLOR)

  function handleSubmit() {
    const trimmed = name.trim()
    if (!trimmed) return
    onCreateBoard(trimmed, backgroundColor)
    setOpen(false)
    setName('')
    setBackgroundColor(DEFAULT_COLOR)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex h-24 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-transparent text-sm text-muted-foreground hover:border-foreground/30 hover:text-foreground transition-colors">
          <Plus className="size-4" />
          Create new board
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create board</DialogTitle>
        </DialogHeader>

        {/* Board preview */}
        <div
          className="flex h-24 items-end rounded-lg p-3 mb-2"
          style={{ backgroundColor: backgroundColor ?? '#64748b' }}
        >
          <span className="text-sm font-semibold text-foreground">
            {name || 'Board name'}
          </span>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="board-name">Board name</Label>
            <Input
              id="board-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My board"
              maxLength={100}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit()
              }}
            />
          </div>

          <div className="space-y-2">
            <Label>Background color</Label>
            <div className="grid grid-cols-5 gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  className="relative h-8 rounded-md transition-all hover:brightness-90 focus:outline-none focus:ring-2 focus:ring-ring"
                  style={{ backgroundColor: color.value }}
                  title={color.label}
                  onClick={() => setBackgroundColor(color.value)}
                >
                  {backgroundColor === color.value && (
                    <span className="absolute inset-0 flex items-center justify-center text-foreground/60 text-sm">✓</span>
                  )}
                </button>
              ))}
              <button
                type="button"
                className="h-8 rounded-md border text-xs text-muted-foreground hover:bg-muted transition-colors"
                onClick={() => setBackgroundColor(null)}
              >
                None
              </button>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!name.trim() || isPending}>
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
