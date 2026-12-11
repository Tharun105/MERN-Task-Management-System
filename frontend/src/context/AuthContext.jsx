import { useMemo, useState } from 'react'
import apiClient from '../api/client.js'
import AuthContext from './authContext.js'

function getStoredUser() {
  try {
    const storedUser = sessionStorage.getItem('taskflow_user')
    return storedUser ? JSON.parse(storedUser) : null
  } catch {
    sessionStorage.removeItem('taskflow_user')
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('taskflow_token'))
  const [user, setUser] = useState(getStoredUser)

  const login = async (credentials) => {
    const { data } = await apiClient.post('/auth/login', credentials)
    sessionStorage.setItem('taskflow_token', data.token)
    sessionStorage.setItem('taskflow_user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  const register = async (details) => {
    const { data } = await apiClient.post('/auth/register', details)
    return data
  }

  const logout = () => {
    sessionStorage.removeItem('taskflow_token')
    sessionStorage.removeItem('taskflow_user')
    setToken(null)
    setUser(null)
  }

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token && user), login, register, logout }),
    [token, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
