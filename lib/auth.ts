import api from './api'

export const authService = {
  login: async (email: string, password: string) => {
    // get csrf cookie
    await api.get('sanctum/csrf-cookie')

    // login
    return api.post('/login', {
      email,
      password
    })
  },

  register: async (userData: any) => {
    await api.get('/sanctum/csrf-cookie')
    return api.post('/register', userData)
  },

  logout: async () => {
    return api.post('/logout')
  },

  getUser: () => api.get('/user')
}