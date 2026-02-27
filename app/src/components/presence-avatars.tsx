function initials(value: string) {
  return value.slice(0, 2).toUpperCase()
}

export function PresenceAvatars(props: {
  viewers: Array<{ id: string; name?: string }>
}) {
  if (!props.viewers.length) {
    return <p className="text-xs text-muted-foreground">No other viewers</p>
  }

  const visible = props.viewers.slice(0, 5)
  const extra = props.viewers.length - visible.length

  return (
    <div className="flex items-center">
      {visible.map((viewer, index) => (
        <span
          key={viewer.id}
          className="inline-flex size-7 items-center justify-center rounded-full border-2 border-white/60 bg-white/30 backdrop-blur-sm text-[10px] font-semibold text-white"
          style={{ marginLeft: index === 0 ? 0 : -8 }}
          title={viewer.name ?? viewer.id}
        >
          {initials(viewer.name ?? viewer.id)}
        </span>
      ))}
      {extra > 0 ? <span className="ml-2 text-xs text-muted-foreground">+{extra}</span> : null}
    </div>
  )
}
