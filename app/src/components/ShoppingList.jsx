import PdfActions from './PdfActions'
import { useState } from 'react'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { GROUPS } from '../catalog'

const groupOrder = [0, 1, 2, 4, 5, 6, 3]

export default function ShoppingList({ people, totals, products, recipes, have, onToggle, invalid }) {
  const [open, setOpen] = useState(true)
  const entries = Object.entries(totals).sort(([a], [b]) => products[a][0].localeCompare(products[b][0], 'ru'))
  const groups = groupOrder.map(group => ({
    name: GROUPS[group],
    products: entries.filter(([id]) => products[id][1] === group)
      .map(([id, grams]) => ({ id, name: products[id][0], grams, have: have[id] === grams })),
  })).filter(group => group.products.length)
  const remaining = entries.filter(([id]) => !have[id]).length
  return (
    <section aria-labelledby="shopping-title" className="mt-8">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h2 id="shopping-title" className="font-editorial text-3xl font-bold">Итого нужно купить</h2>
        {!invalid && entries.length > 0 && <Badge className="px-3 py-1">Осталось позиций: {remaining}</Badge>}
        <Button className="min-h-11 sm:ml-auto" aria-controls="shopping" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Свернуть' : 'Развернуть'}
        </Button>
      </div>
      <div id="shopping" hidden={!open}>
        {invalid ? <p>Введи корректное количество людей, чтобы рассчитать закупку.</p>
          : !entries.length ? <p>Выбери блюда, чтобы увидеть список покупок.</p>
          : <div className="grid items-start gap-4 min-[521px]:grid-cols-2 min-[1100px]:grid-cols-3">
            {groups.map(group => (
                <Card key={group.name} className="min-w-0 gap-2 rounded-2xl bg-surface p-4 text-on-surface shadow-level-1">
                  <h3 className="font-editorial text-xl font-bold wrap-anywhere">{group.name}</h3>
                  <ul>
                    {group.products.map(({ id, grams, name }) => (
                      <li key={id} className="border-t border-current/20 pt-3 wrap-anywhere">
                        <p className={have[id] ? 'line-through' : 'font-medium'}>{name} — {grams.toLocaleString('ru-RU')} г</p>
                        <label className="flex min-h-11 cursor-pointer items-center gap-2">
                          <input type="checkbox" className="size-5 accent-primary" checked={have[id] === grams}
                            aria-label={'Уже есть: ' + name} onChange={() => onToggle(id, grams)} />
                          Уже есть
                        </label>
                      </li>
                    ))}
                  </ul>
                </Card>
            ))}
          </div>}
        <PdfActions key={JSON.stringify([people, invalid, totals, have])} groups={groups} people={people} count={remaining} invalid={invalid} />
      </div>
      <details className="mt-5 rounded-2xl bg-surface px-5 py-2">
        <summary className="min-h-11 cursor-pointer py-3 font-bold">Как рассчитан вес продуктов</summary>
        <p>Вес на 1 порцию умножаем на размер порции и число людей. Складываем вес одинаковых продуктов и округляем вверх до целого грамма.</p>
        {recipes.map(recipe => (
          <div key={recipe.id} className="my-4 wrap-anywhere">
            <h3 className="font-bold">{recipe.name} · на 1 порцию</h3>
            <p>{Object.entries(recipe.ingredients).map(([id, grams]) => products[id][0] + ' — ' + grams + ' г').join(', ')}</p>
          </div>
        ))}
      </details>
    </section>
  )
}
