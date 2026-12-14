import { ArrowRight } from 'lucide-react'
import { ActionLink } from '../../app/Links'
import { Card } from '../../design-system/components'
import { HealthCheck } from './HealthCheck'
import { ServiceBook } from './ServiceBook'

export function Home() {
  return (
    <div className="grid gap-6">
      <title>Inicio · Service Control Book</title>
      <Card className="flex items-center justify-between gap-4">
        <div className="grid min-w-0 flex-1 py-2 sm:justify-items-start sm:py-4 sm:pl-3">
          <h1 className="text-4xl font-semibold">Bienvenido a SCB</h1>
          <p className="mt-2 mb-6">Accede a la gestión de servicios de GAPSI.</p>
          <ActionLink to="/services">
            Gestión de Servicios <ArrowRight className="ml-2 size-icon" aria-hidden />
          </ActionLink>
        </div>
        <ServiceBook />
      </Card>
      <HealthCheck />
    </div>
  )
}
