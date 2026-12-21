import { Button } from './ui/button'
import { Card } from './ui/card'
import { CATEGORIES } from '../catalog'
import RecipeField from './RecipeField'

export default function SavedRecipes({ recipes, products, selected, onSelect, onAdd }) {
  const current = recipes.find(recipe => recipe.id === selected)
  const sorted = [...recipes].sort((a, b) => a.name.localeCompare(b.name, 'ru'))
  return (
    <Card className="mt-4 rounded-2xl bg-surface p-6 text-on-surface shadow-level-1">
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
        <RecipeField id="saved-recipes" label="Сохранённые рецепты" disabled={!recipes.length} value={selected} onChange={onSelect}>
          <option value="">{recipes.length ? 'Выбери рецепт' : 'Сохранённых рецептов пока нет'}</option>
          {sorted.map(recipe => (
            <option key={recipe.id} value={recipe.id}>
              {recipe.name} · {recipe.snack ? 'Перекус' : CATEGORIES.find(([id]) => id === recipe.category)[1]}
            </option>
          ))}
        </RecipeField>
        <Button className="min-h-11" onClick={onAdd}>Добавить рецепт</Button>
      </div>
      {current && <div className="wrap-anywhere" aria-live="polite">
        <h3 className="font-editorial text-xl font-bold">{current.name}</h3>
        <p>Состав на 1 порцию</p>
        {Object.entries(current.ingredients).map(([id, grams]) => <p key={id}>{products[id][0]} — {grams} г</p>)}
      </div>}
    </Card>
  )
}
