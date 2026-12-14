import { useState } from 'react'
import { Check, CircleHelp, SlidersHorizontal } from 'lucide-react'
import {
  Autocomplete, Button, Card, Checkbox, CurrencyInput, DatePicker, NumberInput,
  Select, TextArea, TextField, Toast,
} from '../components'

const types = [
  { value: 'PRY', label: 'Proyectos' },
  { value: 'STA', label: 'Staffing' },
  { value: 'BOL', label: 'Bolsa de horas' },
  { value: 'CAP', label: 'Capacitación interna' },
]

const people = [
  { value: '1', label: 'Ana Torres' },
  { value: '2', label: 'Andrés López' },
  { value: '3', label: 'Gabriela Molina' },
  { value: '4', label: 'José Ramírez' },
]

export function Forms() {
  const [name, setName] = useState('Portal de proveedores')
  const [person, setPerson] = useState('')
  const [amount, setAmount] = useState('12500.50')
  const [touched, setTouched] = useState(false)
  const [invalid, setInvalid] = useState('SC')
  const [toast, setToast] = useState(false)
  const error = name.trim() ? '' : 'Escribe un nombre para continuar.'

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
      <Card>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-primary">
          <SlidersHorizontal aria-hidden className="size-icon" />Controles de captura
        </h2>
        <p className="mt-2 text-sm">Prueba los campos con datos de ejemplo. Los cambios son locales.</p>
        <form className="mt-7 grid gap-6 sm:grid-cols-2" noValidate onChange={() => setToast(false)} onSubmit={event => {
          event.preventDefault()
          setTouched(true)
          if (error) event.currentTarget.querySelector('input')?.focus()
          else setToast(event.currentTarget.reportValidity())
        }}>
          <TextField label="Nombre del servicio" name="name" required maxLength={60}
            className="sm:col-span-2" value={name} onChange={e => setName(e.target.value)}
            onBlur={() => setTouched(true)} error={touched ? error : ''} />
          <Select label="Tipo de servicio" options={types} defaultValue="PRY" />
          <Autocomplete label="Responsable" options={people} value={person} onValueChange={setPerson} />
          <DatePicker label="Fecha de inicio" />
          <DatePicker label="Fecha de fin" />
          <CurrencyInput label="Costo planificado" name="cost" value={amount} onValueChange={setAmount} />
          <NumberInput label="Esfuerzo en horas" min={0} step={1} defaultValue={120} />
          <TextArea label="Observaciones" className="sm:col-span-2" rows={3} maxLength={160}
            placeholder="Escribe una nota" />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-5 sm:col-span-2">
            <Checkbox label="Incluir observaciones" defaultChecked />
            <Button type="submit" className="w-full sm:w-auto"><Check aria-hidden className="size-icon" />Validar ejemplo</Button>
          </div>
        </form>
      </Card>
      <Card>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-primary">
          <CircleHelp aria-hidden className="size-icon" />Estados del campo
        </h2>
        <div className="mt-6 grid gap-5">
          <TextField label="Campo vacío" hint="Selecciona el campo para ver el foco." />
          <TextField label="Con ayuda" defaultValue="SCB-024" hint="Usa letras y números." />
          <TextField label="Con validación" required value={invalid} maxLength={25}
            onChange={e => setInvalid(e.target.value)}
            error={invalid.trim().length < 3 ? 'Ingresa al menos 3 caracteres.' : ''}
            hint="Mínimo 3 caracteres." />
          <TextField label="Solo lectura" readOnly value="Proyecto interno" />
          <TextField label="Deshabilitado" disabled value="Sin asignar" />
          <div className="flex flex-wrap gap-x-6 border-t border-divider pt-3">
            <Checkbox label="Opcional" />
            <Checkbox label="Deshabilitada" disabled />
          </div>
        </div>
      </Card>
      {toast && <Toast tone="success" onDismiss={() => setToast(false)}>Ejemplo validado. No se guardaron datos.</Toast>}
    </div>
  )
}
