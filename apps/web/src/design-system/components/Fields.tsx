import { useState, type ComponentProps, type ChangeEvent, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { FormField, type FieldProps } from './FormField'

type NativeField<T extends 'input' | 'textarea' | 'select'> =
  FieldProps & Omit<ComponentProps<T>, keyof FieldProps | 'type' | 'size'>

type TextProps = NativeField<'input'> & { endAction?: ReactNode; type?: 'text' | 'datetime-local' | 'email' | 'url' | 'tel' | 'search' | 'password' }
type AreaProps = NativeField<'textarea'>

function useCounter({ value, defaultValue, maxLength }: Pick<TextProps, 'value' | 'defaultValue' | 'maxLength'>) {
  const [count, setCount] = useState(String(defaultValue ?? '').length)
  const length = value === undefined ? count : String(value).length
  return {
    counter: maxLength === undefined ? undefined : `${length} / ${maxLength}`,
    update: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (maxLength !== undefined) setCount(event.currentTarget.value.length)
    },
  }
}

export function TextField({ label, hint, error, className, onChange, endAction, ...input }: TextProps) {
  const { counter, update } = useCounter(input)
  return (
    <FormField {...{ label, hint, error, className, counter }} id={input.id} required={input.required} disabled={input.disabled}>
      {field => <>
        <input placeholder=" " {...input} {...field} onChange={e => { update(e); onChange?.(e) }} />
        {endAction && <div className="scb-end-action absolute top-0 right-0">{endAction}</div>}
      </>}
    </FormField>
  )
}

export function TextArea({ label, hint, error, className, onChange, ...area }: AreaProps) {
  const { counter, update } = useCounter(area)
  return (
    <FormField {...{ label, hint, error, className, counter }} id={area.id} required={area.required} disabled={area.disabled}>
      {field => <textarea placeholder=" " {...area} {...field} onChange={e => { update(e); onChange?.(e) }} />}
    </FormField>
  )
}

export function DatePicker({ label, hint, error, className, ...input }: NativeField<'input'>) {
  return (
    <FormField {...{ label, hint, error, className }} id={input.id} required={input.required} disabled={input.disabled}>
      {field => <input {...input} {...field} type="date" />}
    </FormField>
  )
}

export function NumberInput({ label, hint, error, className, ...input }: NativeField<'input'>) {
  return (
    <FormField {...{ label, hint, error, className }} id={input.id} required={input.required} disabled={input.disabled}>
      {field => <input placeholder=" " {...input} {...field} type="number" />}
    </FormField>
  )
}

export type Option = { label: string; value: string }

type SelectProps = Omit<NativeField<'select'>, 'children' | 'multiple'> & {
  options: readonly Option[]
  placeholder?: string
}

export function Select({ label, hint, error, className, options, placeholder = 'Selecciona una opción', ...select }: SelectProps) {
  return (
    <FormField {...{ label, hint, error, className }} id={select.id} required={select.required} disabled={select.disabled}>
      {field => <>
        <select {...select} {...field}>
          <option value="">{placeholder}</option>
          {options.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-field right-field size-icon" />
      </>}
    </FormField>
  )
}

type CheckProps = ComponentProps<'input'> & { label: string }

export function Checkbox({ label, className = '', ...input }: CheckProps) {
  return (
    <label className={`inline-flex min-h-control items-center gap-2 text-sm has-disabled:text-muted ${className}`}>
      <input {...input} type="checkbox" className="size-icon shrink-0 accent-primary" />
      {label}
    </label>
  )
}
