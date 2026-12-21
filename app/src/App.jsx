import RecipeCard from './components/RecipeCard.jsx'

const recipes = [
  {
    id: 'borscht',
    name: 'Борщ',
    ingredients: [
      { name: 'Говядина', grams: 60 },
      { name: 'Картофель', grams: 70 },
      { name: 'Капуста', grams: 50 },
      { name: 'Свёкла', grams: 50 },
      { name: 'Морковь', grams: 20 },
      { name: 'Репчатый лук', grams: 20 },
      { name: 'Томатная паста', grams: 10 },
      { name: 'Растительное масло', grams: 5 },
      { name: 'Соль', grams: 1 },
    ],
    instruction: 'Свари бульон из говядины. Добавь картофель и капусту. Потуши свёклу, морковь и лук с томатной пастой на масле, добавь в бульон и посоли. Вари до мягкости овощей.',
  },
  {
    id: 'noodle-soup',
    name: 'Суп-лапша',
    ingredients: [
      { name: 'Говядина', grams: 70 },
      { name: 'Лапша', grams: 25 },
      { name: 'Картофель', grams: 70 },
      { name: 'Морковь', grams: 25 },
      { name: 'Репчатый лук', grams: 20 },
      { name: 'Соль', grams: 1 },
    ],
    instruction: 'Свари бульон из говядины. Добавь нарезанные картофель, морковь и лук. Когда овощи станут мягкими, добавь лапшу и соль. Вари лапшу столько, сколько указано на упаковке.',
  },
  {
    id: 'lentil-soup',
    name: 'Чечевичный суп',
    ingredients: [
      { name: 'Красная чечевица', grams: 60 },
      { name: 'Морковь', grams: 40 },
      { name: 'Репчатый лук', grams: 30 },
      { name: 'Растительное масло', grams: 5 },
      { name: 'Соль', grams: 1 },
    ],
    instruction: 'Обжарь морковь и лук на масле. Добавь промытую чечевицу, залей водой и посоли. Вари, пока чечевица не станет мягкой.',
  },
]

export default function App() {
  return (
    <main className="mx-auto max-w-[1240px] px-4 py-8 md:px-8">
      <h1 className="mb-8 font-editorial text-display-mobile font-bold md:text-display">
        meal planer на React
      </h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {recipes.map(({ id, name, ingredients, instruction }) => (
          <RecipeCard
            key={id}
            name={name}
            ingredients={ingredients}
            instruction={instruction}
          />
        ))}
      </div>
    </main>
  )
}
