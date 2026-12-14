import { useId, useRef, useState } from 'react'
import { Check, Search } from 'lucide-react'
import { FormField, type FieldProps } from './FormField'
import type { Option } from './Fields'

type AutocompleteProps = FieldProps & {
  name?: string
  options: readonly Option[]
  value: string
  onValueChange: (value: string) => void
}

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function Autocomplete({ options, value, name, onValueChange, ...props }: AutocompleteProps) {
  const listId = useId()
  const list = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState<string | null>(null)
  const [index, setIndex] = useState(-1)
  const selected = options.find(item => item.value === value)
  const filter = query === selected?.label ? '' : normalize(query?.trim() ?? '')
  const matches = options.filter(item => normalize(item.label).includes(filter))
  const open = query !== null && !props.disabled

  function close() {
    setQuery(null)
    setIndex(-1)
  }

  function choose(option: Option) {
    onValueChange(option.value)
    close()
  }

  return (
    <FormField {...props}>
      {field => <>
        {name && <input type="hidden" name={name} value={value} disabled={field.disabled} />}
        <input {...field} className="scb-control pr-10" placeholder=" " autoComplete="off" role="combobox"
          aria-autocomplete="list" aria-expanded={open} aria-controls={open ? listId : undefined}
          aria-activedescendant={open && matches[index] ? listId + '-' + index : undefined}
          value={query ?? selected?.label ?? ''}
          onClick={e => {
            if (!open) { e.currentTarget.select(); setQuery(selected?.label ?? '') }
          }}
          onChange={e => {
            setQuery(e.target.value)
            setIndex(-1)
            if (!e.target.value) onValueChange('')
          }}
          onBlur={close}
          onKeyDown={e => {
            if (e.key === 'Escape' && open) {
              e.preventDefault()
              e.stopPropagation()
              close()
            } else if (e.key === 'Enter' && open) {
              e.preventDefault()
              if (matches[index]) choose(matches[index])
              else if (matches.length === 1) choose(matches[0])
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              if (!open) setQuery('')
              if (!matches.length) return
              const next = e.key === 'ArrowDown' ? (index + 1) % matches.length
                : index <= 0 ? matches.length - 1 : index - 1
              setIndex(next)
              list.current?.children[next]?.scrollIntoView({ block: 'nearest' })
            }
          }} />
        <Search aria-hidden className="pointer-events-none absolute top-field right-field size-icon text-muted" />
        {open && (
          <ul ref={list} id={listId} role="listbox" aria-label={props.label}
            className="absolute top-11 z-10 max-h-52 w-full overflow-auto rounded-control border border-divider bg-surface py-1 shadow-panel">
            {!matches.length && <li role="option" aria-disabled="true" className="px-3 py-2 text-sm">Sin coincidencias</li>}
            {matches.map((item, i) => (
              <li key={item.value} role="option" id={listId + '-' + i} aria-selected={item.value === value}
                className={`flex min-h-control cursor-pointer items-center justify-between gap-2 px-3 text-sm hover:bg-primary-soft
                  ${index === i ? 'bg-primary-soft text-primary' : ''}`}
                onMouseDown={e => e.preventDefault()} onClick={() => choose(item)}>
                {item.label}
                {item.value === value && <Check aria-hidden className="size-icon-sm text-primary" />}
              </li>
            ))}
          </ul>
        )}
      </>}
    </FormField>
  )
}
