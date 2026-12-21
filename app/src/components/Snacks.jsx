import MoveDish from './MoveDish'
import Portion from './Portion'
import { Button } from './ui/button'
import { SNACK_RECIPES } from '../catalog'
import RecipeField from './RecipeField'

export default function Snacks({ move, nutrition, day, slots, menu, recipes, onSelect, onSlots, onCreate }) {
  const options = recipes.filter(recipe => SNACK_RECIPES.has(recipe.id) || recipe.snack)

  function add() {
    let id = 1
    while (slots.includes(id)) id++
    onSlots(day, [...slots, id])
  }

  return (
    <div className="space-y-3 border-t border-current/20 py-3">
      {slots.map((id, index) => {
        const key = day + '-snack-' + id
        const value = menu[key] ?? ''
        const previous = value && !options.some(recipe => recipe.id === value) && recipes.find(recipe => recipe.id === value)
        return (
          <div key={key} data-slot-key={key} className="data-over:ring-2 data-over:ring-primary">
            <RecipeField id={key} label={'Перекус ' + (index + 1)} value={value}
              onChange={id => id === 'add' ? onCreate(key) : onSelect(key, id)}>
              <option value="">Не выбрано</option>
              {options.map(recipe => <option key={recipe.id} value={recipe.id}>{recipe.name}</option>)}
              {previous && <option value={value}>{previous.name}</option>}
              <option value="add">+ Добавить свой перекус</option>
            </RecipeField>
            <MoveDish slot={key} move={move} />
          <Portion slot={key} nutrition={nutrition} title={'Перекус ' + (index + 1) + ' на 1 человека'} />
            <Button variant="link" className="min-h-11 px-0" onClick={() => onSlots(day, slots.filter(slot => slot !== id), key)}>Убрать перекус</Button>
          </div>
        )
      })}
      <Button variant="outline" className="min-h-11 w-full px-1" disabled={slots.length >= 20} onClick={add}>+ Добавить перекус</Button>
    </div>
  )
}
