import { useState } from 'react'
import { Button } from './ui/button'
import { tips } from '../catalog'
import plate from '../assets/menu-hero-plate.jpg'

export default function PlannerHeader() {
  const [tip, setTip] = useState(() => Math.floor(Math.random() * tips.length))
  const hour = new Date().getHours()
  return (
    <header>
      <div className="flex items-center justify-between border-b border-current/20 py-4">
        <a href="#" className="font-editorial text-3xl font-bold">меню<em className="text-primary">дома</em>·</a>
        <span className="hidden sm:block">Меньше забот. Больше времени вместе.</span>
      </div>
      <div className="grid items-center gap-6 py-8 md:grid-cols-2">
        <div>
          <p className="text-xs font-bold tracking-widest">ДОМАШНЯЯ КУХНЯ · ПЛАН НА НЕДЕЛЮ</p>
          <h1 className="my-4 font-editorial text-display-mobile font-bold md:text-display">Меню на <em className="text-primary">неделю</em></h1>
          <p className="font-editorial text-2xl">{hour < 12 ? 'Доброе утро' : hour < 13 ? 'Добрый день' : 'Добрый вечер'}</p>
          <div className="my-4 rounded-2xl bg-surface/80 px-5 pt-4 pb-1">
            <strong className="text-primary">Совет</strong>
            <p aria-live="polite">{tips[tip]}</p>
            <Button variant="link" className="min-h-11 px-0 underline" onClick={() => setTip((tip + 1) % tips.length)}>Ещё совет</Button>
          </div>
          <p className="font-editorial text-title font-bold">Чтобы не болела голова, что приготовить сегодня</p>
          <p className="mt-2">Собери меню для всей семьи.<br />А мы посчитаем, сколько продуктов купить.</p>
        </div>
        <img src={plate} width="1374" height="1145" alt="Запечённые овощи, фасоль, яйцо и зелень" className="w-full rounded-[28px] object-cover max-md:max-h-60" />
      </div>
    </header>
  )
}
