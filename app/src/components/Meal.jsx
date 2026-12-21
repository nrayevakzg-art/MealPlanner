import { Label } from './ui/label'
import { BREAKFAST_RECIPES, CATEGORIES } from '../catalog'

function option(recipe) {
  return <option key={recipe.id} value={recipe.id}>{recipe.name}</option>
}

export default function Meal({ day, meal, title, menu, recipes, onSelect }) {
  const prefix = day + '-' + meal
  const breakfast = meal === 'breakfast'
  const fields = breakfast
    ? [[prefix, 'Блюдо'], ...Object.keys(menu).filter(key => key.startsWith(prefix + '-extra-')).map(key => [key, 'Дополнительное блюдо'])]
    : CATEGORIES.map(([category, label]) => [prefix + '-' + category, label, category])

  if (meal === 'lunch') {
    for (const [category, label] of CATEGORIES) {
      const key = day + '-' + category
      if (menu[key]) fields.push([key, label + ' (доп.)', category])
    }
  }

  return (
    <details className="border-t border-current/20 py-1">
      <summary className="min-h-11 cursor-pointer py-3 font-bold">
        {title} · {fields.filter(([key]) => menu[key]).length}/{fields.length}
      </summary>
      {fields.map(([key, label, category]) => (
        <div className="mb-4" key={key}>
          <Label className="mb-1" htmlFor={key}>{label}</Label>
          <select id={key} className="h-11 w-full min-w-0 truncate rounded-lg border border-current/40 bg-surface px-2 text-base md:text-sm"
            value={menu[key] ?? ''} onChange={event => onSelect(key, event.target.value)}>
            <option value="">Не выбрано</option>
            {breakfast ? <>
              <optgroup label="Блюда для завтрака">{recipes.filter(recipe => BREAKFAST_RECIPES.has(recipe.id)).map(option)}</optgroup>
              <optgroup label="Другие блюда и свои рецепты">{recipes.filter(recipe => !BREAKFAST_RECIPES.has(recipe.id)).map(option)}</optgroup>
            </> : recipes.filter(recipe => recipe.category === category).map(option)}
          </select>
        </div>
      ))}
    </details>
  )
}
