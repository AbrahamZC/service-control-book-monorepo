import { FileQuestion } from 'lucide-react'
import { Card } from '../design-system/components'
import { BackLink } from './Links'

export function NotFound() {
  return (
    <Card className="grid justify-items-start gap-4">
      <title>Página no encontrada · SCB</title>
      <FileQuestion className="size-10 text-primary" aria-hidden />
      <h1 className="text-xl font-semibold">Página no encontrada</h1>
      <p>Revisa la dirección o vuelve a Inicio para abrir otra sección.</p>
      <BackLink to="/">Volver a Inicio</BackLink>
    </Card>
  )
}
