import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useGoogleLogin, googleLogout, type TokenResponse } from '@react-oauth/google'

export interface AuthUser {
  name: string
  email: string
  picture: string
}

interface AuthState {
  token: string | null
  user: AuthUser | null
  signIn: () => void
  signOut: () => void
}

const SCOPES = 'openid email profile https://www.googleapis.com/auth/spreadsheets'
const REFRESH_MARGIN_MS = 60_000 // refresh 1 minute before the token expires

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const refreshTimerId = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSuccess = (response: TokenResponse) => {
    setToken(response.access_token)
    const expiresInMs = (Number(response.expires_in) || 3600) * 1000

    if (refreshTimerId.current) clearTimeout(refreshTimerId.current)
    refreshTimerId.current = setTimeout(() => {
      refreshSilently()
    }, Math.max(expiresInMs - REFRESH_MARGIN_MS, 0))

    fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${response.access_token}` },
    })
      .then((res) => res.json())
      .then((profile) =>
        setUser({ name: profile.name, email: profile.email, picture: profile.picture })
      )
      .catch(() => setUser(null))
  }

  const signIn = useGoogleLogin({
    scope: SCOPES,
    onSuccess: handleSuccess,
  })

  // Silent re-auth: reuses the existing Google session without showing UI.
  const refreshSilently = useGoogleLogin({
    scope: SCOPES,
    prompt: '',
    onSuccess: handleSuccess,
    onError: () => {
      setToken(null)
      setUser(null)
    },
  })

  useEffect(() => {
    return () => {
      if (refreshTimerId.current) clearTimeout(refreshTimerId.current)
    }
  }, [])

  const signOut = () => {
    if (refreshTimerId.current) clearTimeout(refreshTimerId.current)
    googleLogout()
    setToken(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ token, user, signIn, signOut }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
