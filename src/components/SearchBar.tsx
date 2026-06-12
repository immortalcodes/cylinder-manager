interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  resultCount: number
  autoFocus?: boolean
}

export function SearchBar({ value, onChange, resultCount, autoFocus }: SearchBarProps) {
  return (
    <div className="sticky top-0 z-10 bg-white px-4 pb-2 pt-3">
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
        </svg>
        <input
          type="search"
          inputMode="search"
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search brand, company, warehouse"
          className="h-11 w-full rounded-lg border border-gray-200 bg-gray-100 pl-10 pr-10 text-base text-gray-900 placeholder:text-gray-400 focus:border-indigo-600 focus:bg-white focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-lg text-gray-400 active:bg-gray-200"
          >
            ×
          </button>
        )}
      </div>
      {value && (
        <p className="mt-2 text-sm text-gray-500">
          {resultCount} {resultCount === 1 ? 'result' : 'results'} for "{value}"
        </p>
      )}
    </div>
  )
}
