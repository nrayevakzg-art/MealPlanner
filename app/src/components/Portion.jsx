import { Button } from './ui/button'
import NutritionTotal from './NutritionTotal'

export default function Portion({ slot, nutrition, title }) {
  const dish = nutrition.dishes[slot]
  if (!dish) return null
  const { portion } = dish
  const change = value => nutrition.onChange(slot, value)
  return (
    <div className="mt-3">
      <p className="mb-1 font-medium">Порция {portion}%</p>
      <div className="flex flex-wrap gap-2">
        <Button className="size-11" variant="outline" aria-label="Уменьшить порцию" disabled={portion <= 10} onClick={() => change(portion - 10)}>−</Button>
        <Button className="size-11" variant="outline" aria-label="Увеличить порцию" disabled={portion >= 300} onClick={() => change(portion + 10)}>+</Button>
        <Button className="min-h-11 px-2" variant="outline" aria-label="Сбросить порцию" onClick={() => change(100)}>100%</Button>
      </div>
      <NutritionTotal dishes={[dish]} title={title} />
    </div>
  )
}
