import { useLocation, useNavigate } from 'react-router-dom'

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg
      className="h-6 w-6"
      fill={active ? 'currentColor' : 'none'}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9-9 9 9M5 10v10h14V10" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
    </svg>
  )
}

export function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const isList = location.pathname === '/'
  const isAdd = location.pathname.startsWith('/add') || location.pathname.startsWith('/edit')

  return (
    <nav className="flex h-16 items-stretch border-t border-gray-100 bg-white pb-[env(safe-area-inset-bottom)]">
      <button
        type="button"
        onClick={() => navigate('/')}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
          isList ? 'text-indigo-600' : 'text-gray-400'
        }`}
      >
        <HomeIcon active={isList} />
        List
      </button>
      <button
        type="button"
        onClick={() => navigate('/add')}
        className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
          isAdd ? 'text-indigo-600' : 'text-gray-400'
        }`}
      >
        <PlusIcon />
        Add
      </button>
      <button
        type="button"
        onClick={() => navigate('/', { state: { focusSearch: true } })}
        className="flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium text-gray-400"
      >
        <SearchIcon />
        Search
      </button>
    </nav>
  )
}
