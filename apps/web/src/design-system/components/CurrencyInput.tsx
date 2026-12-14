import { useState } from 'react'
import { FormField, type FieldProps } from './FormField'

type CurrencyProps = FieldProps & {
  name?: string
  value: string
  onValueChange: (value: string) => void
  readOnly?: boolean
}

const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

// El formulario conserva el decimal sin el símbolo de la moneda ni los separadores de miles.
export function CurrencyInput({ name, value, onValueChange, readOnly, ...props }: CurrencyProps) {
  const [editing, setEditing] = useState(false)
  const display = editing || value === '' ? value : mxn.format(Number(value))
  return (
    <FormField {...props}>
      {field => <>
        {name && <input type="hidden" name={name} value={value} disabled={field.disabled} />}
        <input {...field} className="scb-control pr-16 tabular-nums" inputMode="decimal"
          readOnly={readOnly} value={display} placeholder="$0.00"
          onFocus={() => setEditing(!readOnly)}
          onBlur={() => setEditing(false)}
          onChange={event => {
            const raw = event.target.value.replace(/^\$\s*/, '')
            const decimal = /^\d{1,3}(,\d{3})+(\.\d{0,2})?$/.test(raw)
              ? raw.replaceAll(',', '') : raw.replace(',', '.')
            if (/^\d{0,13}(\.\d{0,2})?$/.test(decimal)) {
              onValueChange(decimal.startsWith('.') ? '0' + decimal : decimal)
            }
          }} />
        <span className="pointer-events-none absolute top-0 right-field flex h-control items-center text-xs text-muted">MXN</span>
      </>}
    </FormField>
  )
}
