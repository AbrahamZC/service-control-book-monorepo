import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Card } from '../components'

const colors = [
  ['primary', 'Acción'], ['primary-hover', 'Al pasar el cursor'], ['primary-soft', 'Selección'],
  ['ink', 'Texto'], ['muted', 'Texto auxiliar'], ['field-border', 'Borde'],
  ['divider', 'Divisor'], ['nav-active', 'Menú activo'], ['canvas', 'Lienzo'],
  ['surface', 'Superficie'], ['success', 'Éxito'], ['warning', 'Advertencia'],
  ['error', 'Borde de error'], ['error-text', 'Error'], ['error-surface', 'Alerta'],
  ['primary-disabled', 'Acción inactiva'], ['success-surface', 'Confirmación'], ['warning-surface', 'Precaución'],
]

const styles = [
  ['text-4xl font-semibold', 'Título', '32 / 600'],
  ['text-xl font-semibold', 'Cabecera', '20 / 600'],
  ['text-lg font-semibold', 'Panel', '18 / 600'],
  ['text-base', 'Texto principal', '16 / 400'],
  ['text-base font-light', 'Marcador', '16 / 300'],
  ['text-sm font-semibold', 'Sección', '14 / 600'],
  ['text-sm', 'Navegación', '14 / 400'],
  ['text-xs font-semibold', 'Aviso', '12 / 600'],
  ['text-xs', 'Celda de tabla', '12 / 400'],
  ['text-xs font-light', 'Ayuda y contador', '12 / 300'],
]

export function Foundations() {
  const [copied, setCopied] = useState('')
  const theme = getComputedStyle(document.documentElement)
  async function copy(token: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(token)
    } catch {
      setCopied('error')
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
      <Card>
        <h2 className="text-lg font-semibold">Paleta de colores</h2>
        <p className="mt-1 mb-5 text-sm" role="status">
          {copied === 'error' ? 'Copia el valor manualmente.' : copied ? `Valor de ${copied} copiado.` : 'Selecciona un color para copiar su valor.'}
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
          {colors.map(([token, name]) => {
            const value = theme.getPropertyValue('--color-' + token).trim()
            return (
              <button key={token} type="button" title={'--color-' + token}
                className="group text-left text-sm" onClick={() => copy(token, value)}>
                <span style={{ background: value }} className="mb-2 block h-12 rounded-control border border-ink/10" />
                <span className="flex items-center justify-between gap-1">
                  {name}
                  {copied === token ? <Check className="size-icon-sm shrink-0 text-success" />
                    : <Copy className="size-icon-sm shrink-0 text-muted group-hover:text-primary" />}
                </span>
                <span className="block text-xs break-all text-muted">{value}</span>
              </button>
            )
          })}
        </div>
      </Card>
      <div className="grid gap-6">
        <Card>
          <h2 className="text-lg font-semibold">Roboto</h2>
          <p className="mt-1 mb-3 text-sm">Tamaño en px / peso · Interlineado 130 %</p>
          <dl className="divide-y divide-divider">
            {styles.map(([style, name, metrics]) => (
              <div key={name} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <dt className={style}>{name}</dt>
                <dd className="text-xs text-muted tabular-nums">{metrics}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card>
          <h2 className="mb-4 text-lg font-semibold">Medidas y elevación</h2>
          <div className="grid gap-3 text-sm">
            <div className="flex h-control items-center rounded-control bg-primary-soft px-field shadow-control">Campo · 40 px · Radio 4 px</div>
            <div className="flex min-h-action items-center rounded-panel bg-surface px-4 shadow-panel">Panel · Radio 8 px</div>
          </div>
        </Card>
      </div>
    </div>
  )
}
