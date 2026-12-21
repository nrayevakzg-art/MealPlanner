import NutritionTotal from './NutritionTotal'
import Snacks from './Snacks'
import { useState } from 'react'
import { Card } from './ui/card'
import { Button } from './ui/button'
import { MEAL_TIMES } from '../catalog'
import Meal from './Meal'

export default function DayCard({ nutrition, day, name, menu, recipes, onSelect, slots, onSlots, onCreate }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <Card className="min-w-0 gap-0 rounded-2xl bg-surface px-4 py-2 text-on-surface shadow-level-1">
      <h3 className="font-editorial text-xl font-bold">
        <span className="hidden items-center justify-between py-2 md:flex">
          {name}<em className="text-2xl font-normal text-primary" aria-hidden="true">0{day + 1}</em>
        </span>
        <Button variant="ghost" className="min-h-11 w-full justify-between px-0 text-xl font-bold md:hidden"
          aria-expanded={expanded} aria-controls={'day-' + day} onClick={() => setExpanded(!expanded)}>
          {name}<span aria-hidden="true">{expanded ? '−' : '+'}</span>
        </Button>
      </h3>
      <div id={'day-' + day} className={expanded ? '' : 'max-md:hidden'}>
        {MEAL_TIMES.map(([meal, title]) => (
          <Meal nutrition={nutrition} key={meal} day={day} meal={meal} title={title} menu={menu} recipes={recipes} onSelect={onSelect} />
        ))}
        <Snacks nutrition={nutrition} day={day} slots={slots} menu={menu} recipes={recipes} onSelect={onSelect} onSlots={onSlots} onCreate={onCreate} />
        <NutritionTotal title="КБЖУ за день на 1 человека" limit={nutrition.limit}
          dishes={Object.keys(menu).filter(key => key.startsWith(day + '-')).map(key => nutrition.dishes[key])} />
      </div>
    </Card>
  )
}
