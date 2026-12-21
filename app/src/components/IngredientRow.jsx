import { Button } from './ui/button'
import { GROUPS } from '../catalog'
import { findProduct } from '../storage'
import RecipeField from './RecipeField'

export default function IngredientRow({ row, products, snack, errors, onChange, onRemove }) {
  const known = products[findProduct(row.name, products)]
  return (
    <div className="grid min-w-0 gap-4 rounded-xl bg-page/60 p-4">
      <RecipeField id={'product-' + row.id} label={snack ? 'Название перекуса' : 'Продукт'}
        list="products" value={row.name} error={errors?.name} onChange={name => onChange({ name })} />
      <RecipeField id={'group-' + row.id} label="Категория закупки" disabled={!!known}
        value={known ? String(known[1]) : row.group} error={errors?.group} onChange={group => onChange({ group })}>
        <option value="">Выбери категорию</option>
        {GROUPS.map((label, index) => <option key={label} value={index}>{label}</option>)}
      </RecipeField>
      <RecipeField id={'grams-' + row.id} label={snack ? 'Вес 1 порции, г' : 'На 1 порцию, г'}
        inputMode="numeric" value={row.grams} error={errors?.grams} onChange={grams => onChange({ grams })} />
      {onRemove && <Button className="min-h-11" type="button" variant="outline" onClick={onRemove}>Убрать ингредиент</Button>}
    </div>
  )
}
