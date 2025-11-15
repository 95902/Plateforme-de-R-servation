import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: number
  email: string
  nom: string
  prenom: string
  role: 'user' | 'admin'
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (token: string, user: User) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
      login: (token, user) => {
        localStorage.setItem('auth_token', token)
        set({
          token,
          user,
          isAuthenticated: true,
          isAdmin: user.role === 'admin',
        })
      },
      logout: () => {
        localStorage.removeItem('auth_token')
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          isAdmin: false,
        })
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)
