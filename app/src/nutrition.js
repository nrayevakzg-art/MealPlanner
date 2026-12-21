import { NUTRITION_DATA } from './nutritionData.js'
import { nameKey } from './storage.js'

export const nutrients = [['kcal', 'Ккал'], ['protein', 'Белки, г'], ['fat', 'Жиры, г'], ['carbs', 'Углеводы, г']]

export function nutritionSource(id, name) {
  return NUTRITION_DATA[id] ?? Object.values(NUTRITION_DATA).find(item => nameKey(item.label) === nameKey(name))
}

// Сохраняем точные значения до вывода итогов блюда, приёма и дня.
export function calculateDish(recipe, portion, products, customNutrition) {
  const totals = { kcal: 0, protein: 0, fat: 0, carbs: 0 }
  const missing = []
  for (const [id, grams] of Object.entries(recipe.ingredients)) {
    const name = products[id][0]
    const info = recipe.snackNutrition ?? customNutrition[id] ?? nutritionSource(id, name)
    if (!Number.isFinite(info?.fraction) || nutrients.some(([key]) => !Number.isFinite(info[key]))) {
      missing.push(name)
      continue
    }
    for (const [key] of nutrients) totals[key] += grams * info.fraction * info[key] / 100 * portion / 100
  }
  return { totals, missing, portion }
}
