import { useState } from 'react'
import { Button } from './ui/button'
import RecipeField from './RecipeField'
import { GROUPS } from '../catalog'
import { cleanName, findProduct, validNutrition } from '../storage'
import { nutritionNumber } from '../recipes'
import { nutrients, nutritionSource } from '../nutrition'
import { NUTRITION_DATA } from '../nutritionData'

export default function NutritionGuide({ products, custom, onSave }) {
  const [name, setName] = useState('')
  const [fields, setFields] = useState({})
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const id = findProduct(name, products)
  const source = nutritionSource(id, name)
  const options = [...Object.values(products).map(([label]) => label),
    ...Object.entries(NUTRITION_DATA).filter(([key]) => !products[key]).map(([, item]) => item.label)]

  function select(value) {
    setName(value)
    const own = custom[findProduct(value, products)]
    setFields(own ? { ...own, fraction: own.fraction === null ? '' : String(Number((own.fraction * 100).toFixed(10))) } : {})
    setErrors({})
    setNotice('')
  }

  function field(key) {
    return {
      id: 'nutrition-' + key, value: fields[key] ?? '', error: errors[key],
      onChange: value => {
        setFields({ ...fields, [key]: value })
        setNotice('')
      },
    }
  }

  function save(event) {
    event.preventDefault()
    const form = event.currentTarget
    const problems = {}
    const product = cleanName(name)
    if (!product || product.length > 80) problems.name = 'Введи название от 1 до 80 символов.'
    if (!id && !fields.group) problems.group = 'Выбери категорию закупки.'
    const value = { basis: fields.basis, fraction: 1 }
    for (const [key] of nutrients) {
      value[key] = nutritionNumber(String(fields[key] ?? ''))
      if (!Number.isFinite(value[key])) problems[key] = 'Введи число от 0.'
    }
    if (value.kcal > 1000) problems.kcal = 'Допустимо до 1000 ккал.'
    if (value.protein + value.fat + value.carbs > 100) problems.protein = 'Сумма БЖУ не больше 100 г.'
    if (!value.basis) problems.basis = 'Выбери основу веса.'
    if (value.basis === 'edible') {
      value.fraction = fields.fraction?.trim() ? nutritionNumber(fields.fraction) / 100 : null
      if (value.fraction !== null && !(value.fraction > 0 && value.fraction <= 1)) problems.fraction = 'Укажи больше 0 и до 100%.'
    }
    setErrors(problems)
    if (Object.keys(problems).length || !validNutrition(value)) {
      requestAnimationFrame(() => form.querySelector('[aria-invalid=true]')?.focus())
      return
    }
    onSave(id, product, Number(fields.group), value)
    setNotice('Свои значения применены.')
  }

  return (
    <details className="mt-4 rounded-2xl bg-surface px-6 py-2 shadow-level-1">
      <summary className="min-h-11 cursor-pointer py-2 font-editorial text-xl font-bold">КБЖУ продуктов</summary>
      <form className="grid gap-4 py-4" onSubmit={save}>
        <RecipeField id="nutrition-product" list="nutrition-options" label="Название продукта" value={name}
          onChange={select} error={errors.name} placeholder="Выбери или введи продукт" />
        <datalist id="nutrition-options">{[...new Set(options)].map(label => <option key={label} value={label} />)}</datalist>
        {source && <div className="wrap-anywhere text-sm">
          <p>{source.label} на 100 г съедобной части · {source.kcal} ккал · Б {source.protein} г · Ж {source.fat} г · У {source.carbs} г</p>
          <p>{source.fraction === null ? 'Доля неизвестна' : 'Съедобная часть ' + Math.round(source.fraction * 100) + '%'}</p>
          <a className="underline" href={source.url} target="_blank" rel="noreferrer">{source.source}</a>
          {source.fractionSource && <p>Данные об отходах · {source.fractionSource}</p>}
        </div>}
        {name && !id && <RecipeField {...field('group')} label="Категория закупки">
          <option value="">Выбери категорию</option>
          {GROUPS.map((group, index) => <option key={group} value={index}>{group}</option>)}
        </RecipeField>}
        <strong>Свои значения на 100 г</strong>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {nutrients.map(([key, label]) => <RecipeField key={key} {...field(key)} label={label} inputMode="decimal" />)}
        </div>
        <RecipeField {...field('basis')} label="Значения указаны для">
          <option value="">Выбери основу веса</option>
          <option value="whole">Продукта целиком как взвешен</option>
          <option value="edible">Съедобной части</option>
        </RecipeField>
        {fields.basis === 'edible' && <RecipeField {...field('fraction')} label="Съедобная часть, % от веса" inputMode="decimal" placeholder="Неизвестно" />}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" className="min-h-11">Сохранить КБЖУ</Button>
          {custom[id] && <Button type="button" variant="outline" className="min-h-11" onClick={() => {
            onSave(id, name, null, null)
            setFields({})
            setErrors({})
            setNotice('Свои значения убраны.')
          }}>Убрать свои значения</Button>}
        </div>
        {notice && <p role="status">{notice}</p>}
      </form>
    </details>
  )
}
