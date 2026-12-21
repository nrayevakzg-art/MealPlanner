import { useRef, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { CATEGORIES } from '../catalog'
import { validNutrition } from '../storage'
import { nutritionNumber, prepareCustomRecipe } from '../recipes'
import IngredientRow from './IngredientRow'
import RecipeField from './RecipeField'

const nutrients = [['kcal', 'Ккал на 100 г'], ['protein', 'Белки, г'], ['fat', 'Жиры, г'], ['carbs', 'Углеводы, г']]

export default function RecipeDialog({ snack, recipes, products, onSave, onClose }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState(snack ? 'dessert' : '')
  const [rows, setRows] = useState([{ id: 1, name: '', grams: '', group: snack ? '3' : '' }])
  const nextId = useRef(2)
  const [values, setValues] = useState({})
  const [errors, setErrors] = useState({})

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const result = prepareCustomRecipe(snack ? rows[0].name : name, category, rows, recipes, products)
    const { recipe, errors } = result
    if (snack) {
      recipe.snack = true
      errors.rows[0].name ||= errors.name
      if (Object.values(values).some(value => value.trim())) {
        const nutrition = { basis: 'whole', fraction: 1 }
        for (const [key] of nutrients) {
          nutrition[key] = nutritionNumber(values[key] ?? '')
          if (!(nutrition[key] >= 0)) errors[key] = 'Заполни все 4 поля числами от 0 или оставь их пустыми.'
        }
        if (nutrition.kcal > 1000) errors.kcal = 'Укажи не больше 1000 ккал.'
        if (nutrition.protein + nutrition.fat + nutrition.carbs > 100) errors.protein = 'Сумма БЖУ не должна превышать 100 г.'
        if (validNutrition(nutrition)) recipe.snackNutrition = nutrition
        else result.valid = false
      }
    }
    if (result.valid) {
      if (onSave(recipe, result.newProducts)) return
      errors.rows[0].grams = 'Общий вес слишком велик. Уменьши порцию.'
    }
    setErrors(errors)
    requestAnimationFrame(() => form.querySelector('[aria-invalid=true]')?.focus())
  }

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose() }}>
      <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto bg-surface text-on-surface [--primary:#70451e]">
        <DialogHeader>
          <DialogTitle className="font-editorial text-2xl">{snack ? 'Добавить свой перекус' : 'Добавить рецепт'}</DialogTitle>
          <DialogDescription>Выбери продукт из списка или введи новый. Вес укажи на 1 порцию.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid min-w-0 gap-4" noValidate>
          {!snack && <>
            <RecipeField id="recipe-name" label="Название блюда" value={name} onChange={setName} error={errors.name} />
            <RecipeField id="recipe-category" label="Категория блюда" value={category} onChange={setCategory} error={errors.category}>
              <option value="">Выбери категорию</option>
              {CATEGORIES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </RecipeField>
          </>}
          <datalist id="products">{Object.entries(products).map(([id, [label]]) => <option key={id} value={label} />)}</datalist>
          {rows.map((row, index) => (
            <IngredientRow key={row.id} row={row} products={products} snack={snack} errors={errors.rows?.[index]}
              onChange={patch => setRows(rows.map(item => item.id === row.id ? { ...item, ...patch } : item))}
              onRemove={rows.length > 1 ? () => {
                setRows(rows.filter(item => item.id !== row.id))
                setErrors({})
              } : null} />
          ))}
          {snack ? <>
            <p className="text-sm">КБЖУ на 100 г только для этого перекуса. Заполни все 4 поля или оставь их пустыми для расчёта по справочнику.</p>
            <div className="grid grid-cols-2 gap-4">
              {nutrients.map(([key, label]) => (
                <RecipeField key={key} id={key} label={label} inputMode="decimal" value={values[key] ?? ''}
                  error={errors[key]} onChange={value => setValues({ ...values, [key]: value })} />
              ))}
            </div>
          </> : <Button type="button" variant="outline" className="min-h-11"
            onClick={() => setRows([...rows, { id: nextId.current++, name: '', group: '', grams: '' }])}>+ Добавить ингредиент</Button>}
          <Button type="submit" className="min-h-11">{snack ? 'Сохранить и выбрать' : 'Сохранить рецепт'}</Button>
          <Button type="button" variant="outline" className="min-h-11" onClick={onClose}>Отмена</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
