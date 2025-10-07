<template>
  <div class="register-container">
    <v-card class="register-card" elevation="8">
      <v-card-title class="text-center">
        <h2>Регистрация</h2>
        <p>Создать новый аккаунт</p>
      </v-card-title>

      <v-card-text>
        <v-alert
          v-if="userStore.error"
          type="error"
          class="mb-4"
          dismissible
        >
          {{ userStore.error }}
        </v-alert>

        <v-form @submit.prevent="register" ref="registerForm">
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="userData.first_name"
                label="Имя"
                prepend-inner-icon="mdi-account"
                variant="outlined"
                :rules="[rules.required, rules.name]"
                required
              ></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="userData.last_name"
                label="Фамилия"
                prepend-inner-icon="mdi-account"
                variant="outlined"
                :rules="[rules.required, rules.name]"
                required
              ></v-text-field>
            </v-col>
          </v-row>

          <v-text-field
            v-model="userData.username"
            label="Имя пользователя"
            prepend-inner-icon="mdi-account-circle"
            variant="outlined"
            :rules="[rules.required, rules.username]"
            hint="Только буквы, цифры и подчеркивание"
            required
          ></v-text-field>

          <v-text-field
            v-model="userData.email"
            label="Email"
            type="email"
            prepend-inner-icon="mdi-email"
            variant="outlined"
            :rules="[rules.required, rules.email]"
            required
          ></v-text-field>

          <v-text-field
            v-model="userData.password"
            label="Пароль"
            type="password"
            prepend-inner-icon="mdi-lock"
            variant="outlined"
            :rules="[rules.required, rules.password]"
            hint="Минимум 6 символов"
            required
          ></v-text-field>

          <v-text-field
            v-model="userData.confirmPassword"
            label="Подтверждение пароля"
            type="password"
            prepend-inner-icon="mdi-lock-check"
            variant="outlined"
            :rules="[rules.required, rules.password, rules.confirmPassword]"
            required
          ></v-text-field>

          <v-select
            v-model="userData.department_id"
            label="Департамент"
            prepend-inner-icon="mdi-office-building"
            variant="outlined"
            :items="departments"
            item-title="name"
            item-value="id"
            hint="Выберите ваше подразделение"
            clearable
          ></v-select>

          <v-btn
            type="submit"
            color="primary"
            size="large"
            block
            :loading="userStore.loading"
            :disabled="!isFormValid"
          >
            Зарегистрироваться
          </v-btn>

          <v-btn
            variant="text"
            block
            size="small"
            @click="$router.push('/login')"
          >
            Уже есть аккаунт? Войти
          </v-btn>
        </v-form>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import axios from 'axios'

const router = useRouter()
const userStore = useUserStore()

const userData = ref({
  first_name: '',
  last_name: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  department_id: null
})

const departments = ref([])

const rules = {
  required: value => !!value || 'Обязательное поле',
  name: value => {
    const pattern = /^[a-zA-Zа-яА-Я\s]+$/
    return (value && pattern.test(value)) || 'Только буквы и пробелы'
  },
  username: value => {
    const pattern = /^[a-zA-Z0-9_]+$/
    return pattern.test(value) || 'Только буквы, цифры и подчеркивание'
  },
  email: value => {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return pattern.test(value) || 'Введите корректный email'
  },
  password: value => value.length >= 6 || 'Минимум 6 символов',
  confirmPassword: value => value === userData.value.password || 'Пароли не совпадают'
}

const isFormValid = computed(() => {
  return userData.value.first_name.trim() &&
         userData.value.last_name.trim() &&
         userData.value.username.trim() &&
         userData.value.email.trim() &&
         userData.value.password.length >= 6 &&
         userData.value.confirmPassword === userData.value.password &&
         rules.email(userData.value.email) === true
})

async function loadDepartments() {
  try {
    const response = await axios.get('/api/departments')
    if (response.data.success) {
      departments.value = response.data.data.departments
    }
  } catch (error) {
    console.error('Ошибка загрузки департаментов:', error)
  }
}

async function register() {
  if (!isFormValid.value) return

  const { confirmPassword, ...registrationData } = userData.value

  const result = await userStore.register(registrationData)

  if (result.success) {
    router.push('/dashboard')
  }
  // Ошибка будет показана через userStore.error
}

onMounted(() => {
  loadDepartments()

  // Если пользователь уже авторизован - перенаправляем
  if (userStore.token) {
    router.push('/dashboard')
  }
})
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.register-card {
  max-width: 500px;
  width: 100%;
}

.register-card .v-card-title {
  background: #1976d2;
  color: white;
}

.register-card .v-card-title h2 {
  margin-bottom: 8px;
}

.register-card .v-card-title p {
  margin: 0;
  opacity: 0.9;
}
</style>
