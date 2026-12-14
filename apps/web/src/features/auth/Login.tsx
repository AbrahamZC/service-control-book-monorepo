import { CircleUserRound } from 'lucide-react'
import { BackLink } from '../../app/Links'
import { Card } from '../../design-system/components'

export function Login() {
  return (
    <Card className="grid justify-items-start gap-4">
      <title>Iniciar sesión · SCB</title>
      <CircleUserRound aria-hidden className="size-10 text-primary" />
      <h1 className="text-4xl font-semibold">Iniciar sesión</h1>
      <p>El acceso con tu cuenta corporativa de Google Workspace aún no está habilitado.</p>
      <BackLink to="/">Volver a Inicio</BackLink>
    </Card>
  )
}
