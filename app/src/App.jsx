import FeedbackForm from './components/FeedbackForm'
import { useMove } from './useMove'
import MoveDialog from './components/MoveDialog'
import ShoppingList from './components/ShoppingList'
import NutritionGuide from './components/NutritionGuide'
import RecipeField from './components/RecipeField'
import { calculateDish } from './nutrition'
import { nextId } from './recipes'
import RecipeDialog from './components/RecipeDialog'
import SavedRecipes from './components/SavedRecipes'
import { useState } from 'react'
import { Badge } from './components/ui/badge'
import { Button } from './components/ui/button'
import { Card } from './components/ui/card'
import { Input } from './components/ui/input'
import { Label } from './components/ui/label'
import PlannerHeader from './components/PlannerHeader'
import DayCard from './components/DayCard'
import { DAYS, RECIPES, CATEGORIES, PRODUCTS } from './catalog'
import { loadPlanner, savePlanner, validPeople, shoppingIsSafe, calculateShopping } from './storage'

function validLimit(value) {
  return /^[0-9]+$/.test(value) && Number(value) >= 1 && Number(value) <= 100000
}

export default function App() {
  const [initial] = useState(loadPlanner)
  const [planner, setPlanner] = useState(initial.state)
  const [people, setPeople] = useState(String(planner.people))
  const [message, setMessage] = useState('')
  const [expanded, setExpanded] = useState(true)
  const recipes = [...RECIPES, ...planner.customRecipes]
  const [editor, setEditor] = useState(null)
  const [savedId, setSavedId] = useState('')
  const products = { ...PRODUCTS, ...planner.customProducts }
  const byId = new Map(recipes.map(recipe => [recipe.id, recipe]))
  const move = useMove(planner, byId, update)
  const totals = calculateShopping(byId, planner.menu, planner.people, planner.portions)

  function toggleProduct(id, grams) {
    const haveProducts = { ...planner.haveProducts }
    if (haveProducts[id]) delete haveProducts[id]
    else haveProducts[id] = grams
    update({ ...planner, haveProducts })
  }

  const selected = Object.keys(planner.menu)
  const extra = selected.filter(key => key.includes('-extra-') || key.split('-').length === 2)
  const capacity = DAYS.length * (1 + 2 * CATEGORIES.length) + extra.length + Object.values(planner.snackSlots).flat().length
  const invalid = !validPeople(Number(people))

  const [limit, setLimit] = useState(String(planner.calorieLimit ?? ''))
  const limitValid = limit === '' || validLimit(limit)
  const dishes = Object.fromEntries(selected.map(key => {
    const recipe = byId.get(planner.menu[key])
    return [key, calculateDish(recipe, planner.portions[key] ?? 100, products, planner.customNutrition)]
  }))

  function changeLimit(value) {
    setLimit(value)
    if (value === '') update({ ...planner, calorieLimit: null })
    else if (validLimit(value)) {
      update({ ...planner, calorieLimit: Number(value) })
    }
  }

  function changePortion(key, percent) {
    const portions = { ...planner.portions }
    if (percent === 100) delete portions[key]
    else portions[key] = percent
    update({ ...planner, portions })
  }

  function saveNutrition(id, name, group, value) {
    const customProducts = { ...planner.customProducts }
    const customNutrition = { ...planner.customNutrition }
    const key = id ?? nextId('user-product-', candidate => Object.hasOwn(products, candidate))
    if (!id) customProducts[key] = [name, group]
    if (value) customNutrition[key] = value
    else delete customNutrition[key]
    update({ ...planner, customProducts, customNutrition })
  }

  function update(next) {
    const byId = new Map([...RECIPES, ...next.customRecipes].map(recipe => [recipe.id, recipe]))
    if (!shoppingIsSafe(byId, next.menu, next.portions)) {
      setMessage('Слишком большой общий вес продуктов. Выбери другое блюдо.')
      return false
    }
    const totals = calculateShopping(byId, next.menu, next.people, next.portions)
    const haveProducts = Object.fromEntries(Object.entries(next.haveProducts).filter(([id, weight]) => totals[id] === weight))
    const updated = { ...next, haveProducts }
    move.cancel()
    setPlanner(updated)
    setMessage(initial.readOnly ? '' : savePlanner(updated))
    return true
  }

  function changeSlots(day, ids, removed) {
    const menu = { ...planner.menu }
    const portions = { ...planner.portions }
    if (removed) {
      delete menu[removed]
      delete portions[removed]
    }
    update({ ...planner, menu, portions, snackSlots: { ...planner.snackSlots, [day]: ids } })
  }

  function saveRecipe(recipe, newProducts) {
    const next = {
      ...planner,
      customProducts: { ...planner.customProducts, ...newProducts },
      customRecipes: [...planner.customRecipes, recipe],
    }
    if (recipe.snack) {
      next.menu = { ...planner.menu, [editor]: recipe.id }
      next.portions = { ...planner.portions }
      delete next.portions[editor]
    }
    if (!update(next)) return false
    setSavedId(recipe.id)
    setEditor(null)
    return true
  }

  function selectDish(key, id) {
    const menu = { ...planner.menu }
    const portions = { ...planner.portions }
    if (id) menu[key] = id
    else delete menu[key]
    delete portions[key]
    update({ ...planner, menu, portions })
  }

  function changePeople(event) {
    const value = event.target.value
    setPeople(value)
    if (validPeople(Number(value))) update({ ...planner, people: Number(value) })
  }

  return (
    <main className="min-h-screen bg-page px-4 pb-12 font-ui text-on-surface [--primary:#70451e] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <PlannerHeader />
        <Card className="gap-4 rounded-2xl bg-surface p-6 text-on-surface shadow-level-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-bold">Сколько вас за столом?</h2>
            <p>По 1 порции каждого выбранного блюда на человека.</p>
          </div>
          <div>
            <Label htmlFor="people" className="mb-2">Количество человек</Label>
            <Input id="people" className="min-h-11 border-current/40" type="number" inputMode="numeric" min="1" max="100"
              value={people} onChange={changePeople} aria-invalid={invalid} aria-describedby="people-error" />
            <p id="people-error" className="text-red-800" role="alert">{invalid && 'Введи целое число от 1 до 100.'}</p>
          </div>
        </Card>
        <SavedRecipes recipes={planner.customRecipes} products={products} selected={savedId}
          onSelect={setSavedId} onAdd={() => setEditor('recipe')} />
        <NutritionGuide products={products} custom={planner.customNutrition} onSave={saveNutrition} />
        {editor && <RecipeDialog snack={editor !== 'recipe'} recipes={recipes} products={products}
          onSave={saveRecipe} onClose={() => setEditor(null)} />}
        <p role="status" className="mt-4 text-red-900">{message || initial.message}</p>
        <section aria-labelledby="week-title">
          <div className="flex flex-wrap items-center gap-3 py-5">
            <h2 id="week-title" className="font-editorial text-3xl font-bold">Меню на неделю</h2>
            <Badge className="px-3 py-1">Выбрано {selected.length} из {capacity}</Badge>
            <Button className="min-h-11 rounded-xl sm:ml-auto" aria-expanded={expanded} aria-controls="week"
              onClick={() => setExpanded(!expanded)}>{expanded ? 'Свернуть' : 'Развернуть'}</Button>
          </div>
          {expanded && <div className="mb-4 grid items-center gap-4 rounded-2xl bg-surface p-4 md:grid-cols-2">
            <RecipeField id="calorie-limit" label="Лимит ккал в день на 1 человека" value={limit} inputMode="numeric"
              placeholder="Без лимита" onChange={changeLimit} error={!limitValid && 'Введи целое число от 1 до 100000 или очисти поле.'} />
            <p className="text-sm">КБЖУ рассчитаны примерно на 1 человека по сырым ингредиентам. Количество людей влияет только на закупку.</p>
          </div>}
          {move.target && <MoveDialog move={move} />}
          {expanded && selected.length > 0 && <div className="mb-4 flex flex-wrap items-center gap-2 wrap-anywhere">
            {move.source ? <>
              <p role="status">Переносим «{move.recipe(move.source).name}». Нажми «Сюда» в нужном месте.</p>
              <Button variant="outline" className="min-h-11" onClick={move.cancel}>Отмена</Button>
            </> : <p>Зажми и перетащи название блюда или нажми на него и выбери «Сюда».</p>}
          </div>}
          <div id="week" className={expanded ? 'grid items-start gap-4 md:grid-cols-2 lg:grid-cols-4' : 'hidden'}>
            {DAYS.map((name, day) => (
              <DayCard move={move} key={name} name={name} day={day} menu={planner.menu} recipes={recipes} onSelect={selectDish}
                nutrition={{ dishes, onChange: changePortion, limit: limitValid ? planner.calorieLimit : null }}
                slots={planner.snackSlots[day] ?? []} onSlots={changeSlots} onCreate={setEditor} />
            ))}
          </div>
        </section>
        <ShoppingList people={planner.people} totals={totals} products={products} recipes={recipes} have={planner.haveProducts}
          invalid={invalid} onToggle={toggleProduct} />
        <FeedbackForm />
      </div>
    </main>
  )
}
