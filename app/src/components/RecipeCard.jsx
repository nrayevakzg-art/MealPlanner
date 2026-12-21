export default function RecipeCard({ name, ingredients, instruction }) {
  return (
    <article className="rounded-extra-large bg-surface p-6 shadow-level-1">
      <h2 className="font-editorial text-title font-bold text-primary">{name}</h2>

      <h3 className="mt-4 font-bold">Ингредиенты на 1 порцию</h3>
      <ul className="mt-2 list-disc space-y-1 ps-4">
        {ingredients.map(({ name, grams }) => (
          <li key={name}>{name} — {grams} г</li>
        ))}
      </ul>

      <h3 className="mt-4 font-bold">Как приготовить</h3>
      <p className="mt-2">{instruction}</p>
    </article>
  )
}
