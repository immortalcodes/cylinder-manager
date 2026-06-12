import { useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from './lib/auth'
import { useCylinders } from './hooks/useCylinders'
import { SignInScreen, UserBadge } from './components/Auth'
import { CylinderList } from './components/CylinderList'
import { CylinderForm } from './components/CylinderForm'
import { BottomNav } from './components/BottomNav'

type Cylinders = ReturnType<typeof useCylinders>

function ListPage({ cylinders }: { cylinders: Cylinders }) {
  const navigate = useNavigate()
  const location = useLocation()
  const focusSearch = Boolean((location.state as { focusSearch?: boolean } | null)?.focusSearch)

  return (
    <>
      <header className="flex h-14 items-center justify-between border-b border-gray-100 px-4">
        <h1 className="text-lg font-semibold text-gray-900">Cylinder Manager</h1>
        <UserBadge />
      </header>
      <CylinderList
        cylinders={cylinders.cylinders}
        totalCount={cylinders.totalCount}
        searchQuery={cylinders.searchQuery}
        onSearchChange={cylinders.setSearchQuery}
        loading={cylinders.loading}
        error={cylinders.error}
        isOffline={cylinders.isOffline}
        isFromCache={cylinders.isFromCache}
        onRefresh={cylinders.refresh}
        onEdit={(cylinder) => navigate(`/edit/${cylinder.id}`)}
        onDelete={cylinders.remove}
        autoFocusSearch={focusSearch}
      />
      <BottomNav />
    </>
  )
}

function AddPage({ cylinders, onSaved }: { cylinders: Cylinders; onSaved: (message: string) => void }) {
  const navigate = useNavigate()
  return (
    <CylinderForm
      mode="add"
      isOffline={cylinders.isOffline}
      onCancel={() => navigate('/')}
      onSubmit={async (input) => {
        await cylinders.add(input)
        onSaved('Cylinder added')
        navigate('/')
      }}
    />
  )
}

function EditPage({ cylinders, onSaved }: { cylinders: Cylinders; onSaved: (message: string) => void }) {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const cylinder = id ? cylinders.getById(id) : undefined

  if (!cylinder) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center text-gray-500">
        <p>Cylinder not found.</p>
        <button type="button" onClick={() => navigate('/')} className="font-medium text-indigo-600">
          Back to list
        </button>
      </div>
    )
  }

  return (
    <CylinderForm
      mode="edit"
      initial={cylinder}
      isOffline={cylinders.isOffline}
      onCancel={() => navigate('/')}
      onSubmit={async (input) => {
        await cylinders.update(cylinder.id, input)
        onSaved('Cylinder updated')
        navigate('/')
      }}
    />
  )
}

function App() {
  const { user } = useAuth()
  const cylinders = useCylinders()
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(null), 2000)
  }

  if (!user) {
    return <SignInScreen />
  }

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div className="relative mx-auto flex h-dvh max-w-md flex-col bg-white">
        <Routes>
          <Route path="/" element={<ListPage cylinders={cylinders} />} />
          <Route path="/add" element={<AddPage cylinders={cylinders} onSaved={showToast} />} />
          <Route path="/edit/:id" element={<EditPage cylinders={cylinders} onSaved={showToast} />} />
        </Routes>
        {toast && (
          <div className="pointer-events-none fixed inset-x-0 bottom-20 flex justify-center">
            <div className="rounded-full bg-gray-900 px-4 py-2 text-sm text-white shadow-lg">{toast}</div>
          </div>
        )}
      </div>
    </BrowserRouter>
  )
}

export default App
