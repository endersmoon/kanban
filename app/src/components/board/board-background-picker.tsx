import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

const PRESET_COLORS = [
  { label: 'Blue', value: '#eff6ff' },
  { label: 'Sky', value: '#f0f9ff' },
  { label: 'Cyan', value: '#ecfeff' },
  { label: 'Emerald', value: '#ecfdf5' },
  { label: 'Green', value: '#f0fdf4' },
  { label: 'Lime', value: '#f7fee7' },
  { label: 'Amber', value: '#fffbeb' },
  { label: 'Rose', value: '#fff1f2' },
  { label: 'Purple', value: '#faf5ff' },
]

interface BoardBackgroundPickerProps {
  trigger: React.ReactNode
  currentColor: string | null
  onSelect: (color: string | null) => void
}

export function BoardBackgroundPicker({ trigger, currentColor, onSelect }: BoardBackgroundPickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-64 p-3" align="start">
        <p className="mb-2 text-xs font-medium text-muted-foreground uppercase">Colors</p>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_COLORS.map((color) => (
            <button
              key={color.value}
              className="group relative h-10 rounded-md transition-all hover:brightness-90 focus:outline-none focus:ring-2 focus:ring-ring"
              style={{ backgroundColor: color.value }}
              title={color.label}
              onClick={() => onSelect(color.value)}
            >
              {currentColor === color.value && (
                <span className="absolute inset-0 flex items-center justify-center text-foreground/60 text-lg">
                  ✓
                </span>
              )}
            </button>
          ))}
        </div>
        <button
          className="mt-2 w-full rounded-md border px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted"
          onClick={() => onSelect(null)}
        >
          No color
        </button>
      </PopoverContent>
    </Popover>
  )
}

export { PRESET_COLORS }
