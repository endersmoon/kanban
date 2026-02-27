export function nextPosition(values: number[]) {
  if (!values.length) return 1000
  return Math.max(...values) + 1000
}

export function midpointPosition(before?: number, after?: number) {
  if (before == null && after == null) return 1000
  if (before == null) return after! - 1000
  if (after == null) return before + 1000
  return (before + after) / 2
}
