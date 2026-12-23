import { Input } from './ui/input'
import {
  feedbackPhoneCharactersError, feedbackPhoneLengthError,
  formatFeedbackPhone, readFeedbackPhoneDigits,
} from '../feedback'

export default function FeedbackPhone({ value, onValue, onError, ...props }) {
  function edit(input, text, action = '') {
    if (/\D/.test(text)) return onError(feedbackPhoneCharactersError)
    const digits = readFeedbackPhoneDigits(value)
    const position = index => value.slice(4, index).replace(/\D/g, '').length
    let start = position(input.selectionStart)
    let end = position(input.selectionEnd)
    if (start === end) {
      if (action.endsWith('Backward')) start = Math.max(0, start - 1)
      if (action.endsWith('Forward')) end++
    }
    const next = digits.slice(0, start) + text + digits.slice(end)
    if (next.length > 10) return onError(feedbackPhoneLengthError)
    onValue(formatFeedbackPhone(next))
    const caret = formatFeedbackPhone(next.slice(0, start + text.length)).length || 4
    requestAnimationFrame(() => {
      if (document.activeElement === input) input.setSelectionRange(caret, caret)
    })
  }

  // Нативный beforeinput различает удаление слева и справа от разделителя.
  function listen(input) {
    if (!input) return
    function beforeInput(event) {
      if (!event.cancelable) return
      if (event.inputType.startsWith('delete')) {
        event.preventDefault()
        edit(input, '', event.inputType)
      } else if (event.inputType.startsWith('insert') && typeof event.data === 'string') {
        event.preventDefault()
        edit(input, event.data)
      }
    }
    input.addEventListener('beforeinput', beforeInput)
    return () => input.removeEventListener('beforeinput', beforeInput)
  }

  return (
    <Input {...props} ref={listen} value={value} type="tel" inputMode="numeric" autoComplete="tel-national"
      placeholder="+7 (___) ___-__-__"
      onPaste={event => {
        event.preventDefault()
        edit(event.currentTarget, event.clipboardData.getData('text/plain'))
      }}
      onChange={event => {
        const digits = readFeedbackPhoneDigits(event.target.value)
        if (digits === null) onError(feedbackPhoneCharactersError)
        else if (digits.length > 10) onError(feedbackPhoneLengthError)
        else onValue(formatFeedbackPhone(digits))
      }} />
  )
}
