import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog'
import { Button } from './ui/button'

export default function MoveDialog({ move }) {
  return (
    <Dialog open onOpenChange={open => { if (!open) move.cancel() }}>
      <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto bg-surface text-on-surface [--primary:#70451e]">
        <DialogHeader>
          <DialogTitle>Место занято</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            Здесь уже есть «{move.recipe(move.target).name}». Заменить его на «{move.recipe(move.source).name}»?
          </DialogDescription>
        </DialogHeader>
        <Button className="min-h-11" variant="outline" onClick={move.cancel}>Отмена</Button>
        {move.canSwap && <Button className="min-h-11" onClick={() => move.confirm(true)}>Обменять местами</Button>}
        <Button className="min-h-11" variant="outline" onClick={() => move.confirm(false)}>Заменить</Button>
      </DialogContent>
    </Dialog>
  )
}
