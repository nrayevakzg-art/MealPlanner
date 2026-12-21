function grams(value) {
  return (Math.round(value * 10) / 10).toLocaleString('ru-RU')
}

export default function NutritionTotal({ dishes, title, limit = null }) {
  if (!dishes.length) return null
  const missing = [...new Set(dishes.flatMap(dish => dish.missing))]
  const sum = key => dishes.reduce((total, dish) => total + dish.totals[key], 0)
  const kcal = Math.round(sum('kcal'))
  const difference = limit - kcal

  return (
    <div className={'my-2 space-y-1 wrap-anywhere text-sm ' + (title ? 'rounded-xl bg-page/70 p-3' : '')}>
      <strong>{title || 'На 1 человека'}{missing.length > 0 && ' · неполный расчёт'}</strong>
      <p>{missing.length > 0 && 'Известная часть: '}{kcal} ккал · Б {grams(sum('protein'))} г · Ж {grams(sum('fat'))} г · У {grams(sum('carbs'))} г</p>
      {missing.length > 0 && <p className="text-primary">Нет данных о составе или съедобной части: {missing.join(', ')}.</p>}
      {!missing.length && limit !== null && <p className="font-bold text-primary">
        {difference > 0 ? 'Осталось ' + difference + ' ккал' : difference < 0 ? 'Превышение ' + (-difference) + ' ккал' : 'Лимит достигнут'}
      </p>}
    </div>
  )
}
