import { useState } from 'react'
import { Button } from './ui/button'
import { createShoppingPdf } from '../shoppingPdf'

const fallback = 'Нажми «Скачать PDF» и прикрепи файл в WhatsApp как документ.'

export default function PdfActions({ people, groups, invalid, count }) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function exportList(share) {
    if (invalid) return setMessage('Введи корректное количество людей.')
    if (!groups.length) return setMessage('Выбери блюда, чтобы сохранить список покупок.')
    if (!count) return setMessage('Всё есть — список покупок пуст.')
    setMessage('')
    try {
      const remaining = groups.map(group => ({
        name: group.name,
        products: group.products.filter(product => !product.have),
      })).filter(group => group.products.length)
      const { blob, name } = createShoppingPdf({ people, groups: remaining, count })
      if (share) {
        if (!navigator.share || !navigator.canShare || typeof File !== 'function') return setMessage(fallback)
        const files = [new File([blob], name, { type: 'application/pdf' })]
        if (!navigator.canShare({ files })) return setMessage(fallback)
        setBusy(true)
        await navigator.share({ files, title: 'Список покупок на неделю' })
      } else {
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        link.href = url
        link.download = name
        document.body.append(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(url), 60000)
        setMessage('PDF подготовлен. Если открылся просмотр, выбери «Поделиться» → «Сохранить в Файлы».')
      }
    } catch (error) {
      if (error.name !== 'AbortError') setMessage(share ? fallback : 'Не удалось создать PDF. Попробуй ещё раз.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-4 space-y-2">
      <div className="flex flex-wrap gap-3">
        <Button className="min-h-11" onClick={() => exportList(false)}>Скачать PDF</Button>
        <Button className="min-h-11" variant="outline" disabled={busy} onClick={() => exportList(true)}>Отправить PDF</Button>
      </div>
      <p className="text-sm">В файл попадут только оставшиеся покупки. Для отправки выбери WhatsApp в меню телефона.</p>
      <p role="status">{message}</p>
    </div>
  )
}
