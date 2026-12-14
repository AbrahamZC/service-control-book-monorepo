import { useId, type ReactNode } from 'react'

export type FieldProps = {
  id?: string
  label: string
  required?: boolean
  disabled?: boolean
  hint?: string
  error?: string
  className?: string
}

type ControlProps = Pick<FieldProps, 'disabled' | 'required'> & {
  id: string
  className: string
  'aria-invalid': boolean
  'aria-describedby'?: string
}

type FormFieldProps = FieldProps & {
  counter?: string
  children: (props: ControlProps) => ReactNode
}

export function FormField({
  id, label, hint, error, counter, required, disabled, className = '', children,
}: FormFieldProps) {
  const generated = useId()
  const fieldId = id ?? generated
  const helpId = (hint || error || counter) ? fieldId + '-help' : undefined
  return (
    <div className={`scb-field ${className}`}>
      {children({
        id: fieldId, required, disabled, className: 'scb-control',
        'aria-invalid': Boolean(error), 'aria-describedby': helpId,
      })}
      <label className="scb-label" htmlFor={fieldId}>
        {label}{required && <span aria-hidden className="ml-0.5 text-error-text">*</span>}
      </label>
      {helpId && (
        <div id={helpId} className={`mt-helper flex min-h-4 justify-between gap-2 text-xs font-light
          ${error ? 'text-error-text' : 'text-muted'}`}>
          <span aria-live="polite">{error || hint}</span>
          {counter && <span className="shrink-0 tabular-nums">{counter}</span>}
        </div>
      )}
    </div>
  )
}
