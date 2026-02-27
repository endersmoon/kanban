import { useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface AddColumnPlaceholderProps {
  onAdd: (name: string) => void
  isPending?: boolean
}

export function AddColumnPlaceholder({ onAdd, isPending }: AddColumnPlaceholderProps) {
  const [expanded, setExpanded] = useState(false)
  const [name, setName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleExpand() {
    setExpanded(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  function handleSubmit() {
    const trimmed = name.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setName('')
    // keep expanded for rapid entry
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  function handleCancel() {
    setExpanded(false)
    setName('')
  }

  if (!expanded) {
    return (
      <button
        onClick={handleExpand}
        className="flex h-10 w-64 shrink-0 items-center gap-2 rounded-lg bg-white px-3 text-sm  hover:bg-white/30 transition-colors"
      >
        <Plus className="size-4" />
        Add  list
      </button>
    )
  }

  return (
    <div className="w-64 shrink-0 rounded-lg bg-white shadow-sm p-2 space-y-2">
      <Input
        ref={inputRef}
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter list name..."
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSubmit()
          if (e.key === 'Escape') handleCancel()
        }}
      />
      <div className="flex items-center gap-1">
        <Button size="sm" onClick={handleSubmit} disabled={isPending || !name.trim()}>
          Add list
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="size-8 p-0"
          onClick={handleCancel}
        >
          <X className="size-4" />
        </Button>
      </div>
    </div>
  )
}
