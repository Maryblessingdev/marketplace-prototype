import { useState, type ChangeEvent, type FormEvent } from 'react'
import { searchFields } from './categories.ts'
import { searchPath } from '../../app/routing.ts'
import { trackEvent } from '../../services/analytics.ts'
import type { CategorySlug, SearchField, SearchValues } from '../../types/marketplace.ts'

interface CategorySearchFormProps {
  category: CategorySlug
  initialValues?: SearchValues
}

function localDate(): string {
  const today = new Date()
  const offset = today.getTimezoneOffset()
  return new Date(today.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

function getInitialValues(fields: SearchField[], values: SearchValues = {}): SearchValues {
  return Object.fromEntries(
    fields.map((field) => [field.name, values[field.name] ?? field.defaultValue ?? '']),
  )
}

function fieldError(field: SearchField, value: string): string | undefined {
  if (field.required && !value.trim()) {
    return `${field.label} is required.`
  }

  if (field.type === 'number' && value) {
    const number = Number(value)
    if (!Number.isFinite(number) || number < (field.min ?? 0) || number > (field.max ?? Number.MAX_SAFE_INTEGER)) {
      return `${field.label} must be between ${field.min ?? 0} and ${field.max ?? 'the allowed maximum'}.`
    }
  }

  if (field.type === 'date' && value && value < localDate()) {
    return `${field.label} must be today or later.`
  }

  return undefined
}

function renderField(field: SearchField, value: string, onChange: (value: string) => void) {
  const sharedProps = {
    id: field.name,
    name: field.name,
    required: field.required,
    value,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onChange(event.target.value),
  }

  if (field.type === 'select') {
    return (
      <select {...sharedProps}>
        {(field.options ?? []).map((option) => (
          <option value={option.value} key={option.label}>{option.label}</option>
        ))}
      </select>
    )
  }

  return (
    <input
      {...sharedProps}
      type={field.type}
      placeholder={field.placeholder}
      min={field.type === 'date' ? localDate() : field.min}
      max={field.max}
    />
  )
}

export function CategorySearchForm({ category, initialValues }: CategorySearchFormProps) {
  const fields = searchFields[category]
  const [values, setValues] = useState(() => getInitialValues(fields, initialValues))
  const [errors, setErrors] = useState<Record<string, string>>({})

  function updateField(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    for (const field of fields) {
      const error = fieldError(field, values[field.name] ?? '')
      if (error) {
        nextErrors[field.name] = error
      }
    }

    const departureDate = values.departureDate
    const returnDate = values.returnDate
    const checkIn = values.checkIn
    const checkOut = values.checkOut
    if (departureDate && returnDate && returnDate < departureDate) {
      nextErrors.returnDate = 'Return date must be on or after departure.'
    }
    if (checkIn && checkOut && checkOut <= checkIn) {
      nextErrors.checkOut = 'Check-out must be after check-in.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    trackEvent('search_submitted', { category })
    window.location.hash = searchPath(category, values).slice(1)
  }

  return (
    <form className="search-form" onSubmit={handleSubmit} noValidate>
      <div className="search-fields">
        {fields.map((field) => (
          <div className={`field ${errors[field.name] ? 'field-invalid' : ''}`} key={field.name}>
            <label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="required-mark" aria-hidden="true"> *</span>}
            </label>
            {renderField(field, values[field.name] ?? '', (value) => updateField(field.name, value))}
            {errors[field.name] && <span className="field-error" role="alert">{errors[field.name]}</span>}
          </div>
        ))}
      </div>
      <button className="button button-primary search-submit" type="submit">
        <span aria-hidden="true">⌕</span>
        Search {category === 'packages' ? 'packages' : category.replace('-', ' ')}
      </button>
    </form>
  )
}
