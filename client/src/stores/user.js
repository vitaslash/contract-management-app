import { defineStore } from 'pinia'
import axios from 'axios'
import { useRouter } from 'vue-router'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: null,
    user: null,
    loading: false,
    error: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    userRole: (state) => state.user?.role,
    userFullName: (state) => state.user
      ? `${state.user.first_name} ${state.user.last_name}`
      : '',
    userDepartment: (state) => state.user?.department
  },

  actions: {
    // Установка заголовка авторизации для всех запросов
    setAuthHeader(token) {
      if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      } else {
        delete axios.defaults.headers.common['Authorization']
      }
    },

    // Вход в систему
    async login(credentials) {
      this.loading = true
      this.error = null

      try {
        console.log('Отправка запроса на авторизацию:', credentials)

        const response = await axios.post('/api/auth/login', credentials)

        if (response.data.success) {
          const { user, token } = response.data.data

          this.token = token
          this.user = user

          // Сохраняем токен в localStorage
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))

          // Устанавливаем заголовок авторизации
          this.setAuthHeader(token)

          console.log('Успешная авторизация:', user)
          return { success: true, user, token }
        } else {
          throw new Error(response.data.message || 'Ошибка авторизации')
        }
      } catch (error) {
        console.error('Ошибка авторизации:', error)
        this.error = error.response?.data?.message || error.message
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // Выход из системы
    async logout() {
      try {
        // Очищаем локальное состояние
        this.token = null
        this.user = null
        this.error = null

        // Удаляем из localStorage
        localStorage.removeItem('token')
        localStorage.removeItem('user')

        // Удаляем заголовок авторизации
        this.setAuthHeader(null)

        console.log('Выход из системы выполнен')
      } catch (error) {
        console.error('Ошибка при выходе:', error)
      }
    },

    // Проверка авторизации (восстановление сессии)
    async checkAuth() {
      try {
        const token = localStorage.getItem('token')
        const userStr = localStorage.getItem('user')

        if (!token || !userStr) {
          console.log('Токен или данные пользователя не найдены')
          return false
        }

        // Восстанавливаем данные из localStorage
        this.token = token
        this.user = JSON.parse(userStr)
        this.setAuthHeader(token)

        // Проверяем токен на сервере
        const response = await axios.get('/api/auth/verify')

        if (response.data.success) {
          console.log('Токен действителен, сессия восстановлена')
          return true
        } else {
          // Токен недействителен - очищаем данные
          await this.logout()
          return false
        }
      } catch (error) {
        console.error('Ошибка проверки авторизации:', error)
        // В случае ошибки - очищаем данные
        await this.logout()
        return false
      }
    },

    // Получение профиля пользователя
    async getProfile() {
      try {
        this.loading = true
        this.error = null

        const response = await axios.get('/api/auth/profile')

        if (response.data.success) {
          this.user = response.data.data.user
          localStorage.setItem('user', JSON.stringify(this.user))
          return { success: true, user: this.user }
        } else {
          throw new Error(response.data.message)
        }
      } catch (error) {
        this.error = error.response?.data?.message || error.message
        console.error('Ошибка получения профиля:', error)
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // Регистрация нового пользователя
    async register(userData) {
      this.loading = true
      this.error = null

      try {
        console.log('Отправка запроса на регистрацию:', userData)

        const response = await axios.post('/api/auth/register', userData)

        if (response.data.success) {
          const { user, token } = response.data.data

          this.token = token
          this.user = user

          // Сохраняем токен и данные в localStorage
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(user))

          // Устанавливаем заголовок авторизации
          this.setAuthHeader(token)

          console.log('Успешная регистрация:', user)
          return { success: true, user, token }
        } else {
          throw new Error(response.data.message || 'Ошибка регистрации')
        }
      } catch (error) {
        console.error('Ошибка регистрации:', error)
        this.error = error.response?.data?.message || error.message
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // Обновление профиля
    async updateProfile(userData) {
      try {
        this.loading = true
        this.error = null

        const response = await axios.put('/api/auth/profile', userData)

        if (response.data.success) {
          this.user = response.data.data.user
          localStorage.setItem('user', JSON.stringify(this.user))
          return { success: true, user: this.user }
        } else {
          throw new Error(response.data.message)
        }
      } catch (error) {
        this.error = error.response?.data?.message || error.message
        console.error('Ошибка обновления профиля:', error)
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    }
  }
})
