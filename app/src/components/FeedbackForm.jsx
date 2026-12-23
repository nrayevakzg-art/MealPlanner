import { useState } from 'react'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import FeedbackPhone from './FeedbackPhone'
import { getFeedbackNameError, getFeedbackEmailError, getFeedbackPhoneError, getFeedbackMessageError } from '../feedback'

const fields = [
  ['name', 'Имя', getFeedbackNameError],
  ['email', 'E-mail (необязательно)', getFeedbackEmailError],
  ['phone', 'Номер', getFeedbackPhoneError],
  ['message', 'Сообщение (необязательно)', getFeedbackMessageError],
]
const empty = { name: '', email: '', phone: '', message: '' }

export default function FeedbackForm() {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)

  function showError(key, error) {
    setSuccess(false)
    setErrors(previous => ({ ...previous, [key]: error }))
  }

  function submit(event) {
    event.preventDefault()
    const problems = Object.fromEntries(fields.map(([key, , validate]) => [key, validate(values[key])]))
    const first = fields.find(([key]) => problems[key])
    setErrors(problems)
    setSuccess(!first)
    if (first) event.currentTarget.elements.namedItem(first[0]).focus()
    else setValues(empty)
  }

  return (
    <Card className="mt-8 rounded-2xl bg-surface p-6 text-on-surface shadow-level-1">
      <h2 className="font-editorial text-2xl font-bold">Обратная связь</h2>
      <p>Форма проверяет ввод в браузере. Данные никуда не отправляются.</p>
      <form className="grid gap-4 md:grid-cols-2" noValidate onSubmit={submit}>
        {fields.map(([key, label, validate]) => {
          const id = 'feedback-' + key
          const props = {
            id, name: key, value: values[key], required: key === 'name' || key === 'phone',
            'aria-invalid': Boolean(errors[key]), 'aria-describedby': id + '-error',
            onBlur: () => showError(key, validate(values[key])),
            className: 'min-h-11 w-full rounded-lg border border-current/40 px-3 py-2 text-base',
          }
          function change(value) {
            setValues(previous => ({ ...previous, [key]: value }))
            showError(key, validate(value))
          }
          return (
            <div key={key} className={'min-w-0 space-y-2 ' + (key === 'message' ? 'md:col-span-2' : '')}>
              <Label htmlFor={id}>{label}</Label>
              {key === 'phone' ? <FeedbackPhone {...props} onValue={change} onError={error => showError(key, error)} />
                : key === 'message' ? <textarea {...props} rows={4} onChange={event => change(event.target.value)} />
                : <Input {...props} type={key === 'email' ? 'email' : 'text'} autoComplete={key} onChange={event => change(event.target.value)} />}
              <p className="wrap-anywhere text-red-800" id={id + '-error'} aria-live="polite">{errors[key]}</p>
            </div>
          )
        })}
        <Button className="min-h-11 md:justify-self-start" type="submit">Отправить</Button>
        <p role="status">{success && 'Спасибо, сообщение получено'}</p>
      </form>
    </Card>
  )
}
