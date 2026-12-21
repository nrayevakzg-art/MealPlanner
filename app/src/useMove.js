import { useState } from 'react'

function accepts(slot, recipe) {
  return Boolean(recipe && (slot.includes('-breakfast') || slot.includes('-snack-') || slot.endsWith('-' + recipe.category)))
}

export function useMove(planner, byId, update) {
  const [source, setSource] = useState(null)
  const [target, setTarget] = useState(null)
  const { menu, portions } = planner
  const recipe = key => byId.get(menu[key])

  function cancel() {
    setSource(null)
    setTarget(null)
  }

  function transfer(from, to, swap) {
    if (from === to || !accepts(to, recipe(from)) || (swap && !accepts(from, recipe(to)))) return
    const next = { ...menu, [to]: menu[from] }
    const sizes = { ...portions }
    delete sizes[from]
    delete sizes[to]
    if (portions[from]) sizes[to] = portions[from]
    if (swap) {
      next[from] = menu[to]
      if (portions[to]) sizes[from] = portions[to]
    } else delete next[from]
    update({ ...planner, menu: next, portions: sizes })
    cancel()
  }

  function choose(from, to) {
    if (!to || from === to || !accepts(to, recipe(from))) return
    if (menu[to]) {
      setSource(from)
      setTarget(to)
    } else transfer(from, to, false)
  }

  function dayTarget(from, day) {
    if (!from || Number(from[0]) === day) return null
    const same = day + from.slice(1)
    if (from.includes('-snack-')) {
      const ids = planner.snackSlots[day] ?? []
      if (!ids.length) return null
      return day + '-snack-' + (ids.includes(Number(from.split('-')[2])) ? from.split('-')[2] : ids[0])
    }
    if (from.includes('-breakfast')) return day + '-breakfast'
    return day + (from.includes('-dinner-') ? '-dinner-' : '-lunch-') + recipe(from).category
  }

  function locate(from, x, y) {
    const element = document.elementFromPoint(x, y)
    const zone = element?.closest('[data-slot-key], [data-meal], [data-day]')
    if (!zone) return null
    const { slotKey, meal, day } = zone.dataset
    const key = slotKey || (meal ? (meal.endsWith('breakfast') ? meal : meal + '-' + recipe(from).category) : dayTarget(from, Number(day)))
    return key && key !== from && accepts(key, recipe(from)) ? { key, zone } : null
  }

  return {
    source, target, cancel, locate, choose, dayTarget, recipe,
    start: key => setSource(key === source ? null : key),
    allowed: key => source && key !== source && accepts(key, recipe(source)),
    canSwap: target && accepts(source, recipe(target)),
    confirm: swap => transfer(source, target, swap),
  }
}
