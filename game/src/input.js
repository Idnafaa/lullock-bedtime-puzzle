// Gentle input only: clicks, taps and two arrow keys. Nothing here
// rewards speed — a turn is a turn however long you rest between them.

export function ringAtPoint(state, x, y, width, height) {
  const cx = width / 2;
  const cy = height / 2;
  const unit = Math.min(width, height);
  const dist = Math.hypot(x - cx, y - cy) / unit;
  let best = -1;
  let bestGap = Infinity;
  state.rings.forEach((ring, index) => {
    const gap = Math.abs(dist - ring.radius);
    if (gap < bestGap) { bestGap = gap; best = index; }
  });
  return bestGap < 0.07 ? best : -1;
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    handlers.onTap(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') handlers.onTurn(-1);
    else if (event.key === 'ArrowRight') handlers.onTurn(1);
    else if (event.key === 'Tab') { /* let focus move naturally */ }
    else if (event.key >= '1' && event.key <= '3') handlers.onSelect(Number(event.key) - 1);
    else if (event.key === 'r' || event.key === 'R') handlers.onRestart();
  });
}
