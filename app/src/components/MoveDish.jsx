import { useEffect, useRef } from 'react'
import { Button } from './ui/button'

export default function MoveDish({ move, slot }) {
  const drag = useRef(null)
  const suppressClick = useRef(false)
  const recipe = move.recipe(slot)

  function stop() {
    const pointer = drag.current
    if (!pointer) return
    cancelAnimationFrame(pointer.frame)
    pointer.zone?.removeAttribute('data-over')
    pointer.ghost?.remove()
    drag.current = null
  }

  useEffect(() => stop, [])

  function begin(event) {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY }
  }

  function track(event) {
    const pointer = drag.current
    if (!pointer) return
    if (!pointer.ghost && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) < 7) return
    pointer.x = event.clientX
    pointer.y = event.clientY
    if (pointer.ghost) return
    suppressClick.current = true
    const ghost = document.createElement('div')
    ghost.className = 'pointer-events-none fixed top-0 left-0 z-50 max-w-48 truncate rounded-xl bg-on-surface px-3 py-2 text-surface shadow-lg'
    ghost.textContent = recipe.name
    ghost.setAttribute('aria-hidden', 'true')
    document.body.append(ghost)
    pointer.ghost = ghost

    function paint() {
      const { x, y } = pointer
      ghost.style.transform = 'translate(' + Math.max(0, Math.min(x, window.innerWidth - ghost.offsetWidth)) + 'px,' + (y - 56) + 'px)'
      if (y < 64 || y > window.innerHeight - 64) window.scrollBy(0, y < 64 ? -10 : 10)
      const zone = move.locate(slot, x, y)?.zone
      if (pointer.zone !== zone) {
        pointer.zone?.removeAttribute('data-over')
        zone?.setAttribute('data-over', '')
        pointer.zone = zone
      }
      pointer.frame = requestAnimationFrame(paint)
    }
    paint()
  }

  function finish(event) {
    const target = drag.current?.ghost && move.locate(slot, event.clientX, event.clientY)
    stop()
    if (target) move.choose(slot, target.key)
  }

  return (
    <div className="mt-2 grid min-w-0 gap-2">
      {recipe && <Button variant={move.source === slot ? 'default' : 'outline'}
        className="h-auto min-h-11 min-w-0 touch-none cursor-grab select-none whitespace-normal wrap-anywhere active:cursor-grabbing"
        aria-pressed={slot === move.source} title="Перетащи блюдо или нажми для переноса"
        onPointerDown={begin} onPointerMove={track} onPointerUp={finish} onPointerCancel={stop} onLostPointerCapture={stop}
        onContextMenu={event => event.preventDefault()}
        onClick={event => {
          if (!suppressClick.current || event.detail === 0) move.start(slot)
          suppressClick.current = false
        }}>{recipe.name}</Button>}
      {move.allowed(slot) && <Button className="min-h-11" onClick={() => move.choose(move.source, slot)}>Сюда</Button>}
    </div>
  )
}
