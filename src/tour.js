export function nextStop(index, direction, count) {
  return direction < 0 ? Math.max(0, index - 1) : (index + 1) % count
}
