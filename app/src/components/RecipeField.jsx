import { Label } from './ui/label'
import { Input } from './ui/input'

export default function RecipeField({ id, label, value, onChange, error, children, ...props }) {
  const field = {
    id, value, onChange: event => onChange(event.target.value),
    'aria-invalid': Boolean(error), 'aria-describedby': error ? id + '-error' : undefined,
    className: 'min-h-11 w-full min-w-0 truncate rounded-lg border border-current/40 bg-surface px-3 text-base'
  }
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children ? <select {...field} {...props}>{children}</select> : <Input {...field} {...props} />}
      {error && <p role="alert" id={id + '-error'} className="text-sm text-red-800">{error}</p>}
    </div>
  )
}
