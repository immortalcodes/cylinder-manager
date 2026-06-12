import { useState, type FormEvent } from 'react'
import type { Cylinder, CylinderInput } from '../types'

interface CylinderFormProps {
  mode: 'add' | 'edit'
  initial?: Cylinder
  isOffline: boolean
  onSubmit: (input: CylinderInput) => Promise<void>
  onCancel: () => void
}

interface FormFields {
  brand: string
  company: string
  height: string
  circumference: string
  pieces: string
  warehouse: string
}

const emptyForm: FormFields = {
  brand: '',
  company: '',
  height: '',
  circumference: '',
  pieces: '1',
  warehouse: '',
}

function toFormFields(cylinder?: Cylinder): FormFields {
  if (!cylinder) return emptyForm
  return {
    brand: cylinder.brand,
    company: cylinder.company,
    height: String(cylinder.height),
    circumference: String(cylinder.circumference),
    pieces: String(cylinder.pieces),
    warehouse: cylinder.warehouse,
  }
}

export function CylinderForm({ mode, initial, isOffline, onSubmit, onCancel }: CylinderFormProps) {
  const [fields, setFields] = useState<FormFields>(() => toFormFields(initial))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const setField = (key: keyof FormFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const brand = fields.brand.trim()
    const company = fields.company.trim()
    const warehouse = fields.warehouse.trim()
    const height = Number(fields.height)
    const circumference = Number(fields.circumference)
    const pieces = fields.pieces.trim() === '' ? 1 : Number(fields.pieces)

    if (!brand || !company || !warehouse) {
      setError('Brand, company, and warehouse are required.')
      return
    }
    if (!Number.isFinite(height) || height <= 0) {
      setError('Height must be a positive number.')
      return
    }
    if (!Number.isFinite(circumference) || circumference <= 0) {
      setError('Circumference must be a positive number.')
      return
    }
    if (!Number.isFinite(pieces) || pieces < 0) {
      setError('Pieces must be a non-negative number.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({ brand, company, height, circumference, pieces, warehouse })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-white">
      <header className="flex h-14 items-center gap-3 border-b border-gray-100 px-4">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Back"
          className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 active:bg-gray-100"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold text-gray-900">
          {mode === 'add' ? 'Add Cylinder' : 'Edit Cylinder'}
        </h1>
      </header>

      {isOffline && (
        <div className="mx-4 mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          You're offline. Changes require internet.
        </div>
      )}
      {error && (
        <div className="mx-4 mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        <Field label="Brand" value={fields.brand} onChange={(v) => setField('brand', v)} required />
        <Field
          label="Company"
          value={fields.company}
          onChange={(v) => setField('company', v)}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Height (mm)"
            type="number"
            inputMode="decimal"
            step="any"
            value={fields.height}
            onChange={(v) => setField('height', v)}
            required
          />
          <Field
            label="Circumference (mm)"
            type="number"
            inputMode="decimal"
            step="any"
            value={fields.circumference}
            onChange={(v) => setField('circumference', v)}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Pieces"
            type="number"
            inputMode="numeric"
            value={fields.pieces}
            onChange={(v) => setField('pieces', v)}
          />
          <Field
            label="Warehouse"
            value={fields.warehouse}
            onChange={(v) => setField('warehouse', v)}
            required
          />
        </div>

        <div className="flex-1" />

        <button
          type="submit"
          disabled={submitting || isOffline}
          className="flex h-12 items-center justify-center gap-2 rounded-lg bg-indigo-600 font-medium text-white disabled:opacity-50"
        >
          {submitting && <Spinner />}
          {mode === 'add' ? 'Add Cylinder' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}

interface FieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  inputMode?: 'text' | 'decimal' | 'numeric'
  step?: string
  required?: boolean
}

function Field({ label, value, onChange, type = 'text', inputMode, step, required }: FieldProps) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      <input
        type={type}
        inputMode={inputMode}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-lg border border-gray-200 bg-white px-3 text-base text-gray-900 focus:border-indigo-600 focus:outline-none"
      />
    </label>
  )
}

function Spinner() {
  return (
    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}
