<template>
  <div class="login-container">
    <v-card class="login-card" elevation="8">
      <v-card-title class="text-center">
        <h2>Вход в систему</h2>
        <p>Управление контрактами</p>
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

        <v-form @submit.prevent="login" ref="loginForm">
          <v-text-field
            v-model="credentials.username"
            label="Имя пользователя"
            prepend-inner-icon="mdi-account"
            variant="outlined"
            :rules="[rules.required, rules.username]"
            required
          ></v-text-field>

          <v-text-field
            v-model="credentials.password"
            label="Пароль"
            type="password"
            prepend-inner-icon="mdi-lock"
            variant="outlined"
            :rules="[rules.required, rules.password]"
            required
          ></v-text-field>

          <v-btn
            type="submit"
            color="primary"
            size="large"
            block
            :loading="userStore.loading"
            :disabled="!isFormValid"
          >
            Войти
          </v-btn>

          <v-btn
            variant="outlined"
            block
            color="secondary"
            :to="{name: 'register'}"
            size="large"
            class="mt-2"
          >
            Регистрация
          </v-btn>
        </v-form>

        <v-divider class="my-6"></v-divider>

        <v-card-text class="pa-0">
          <h4>Тестовые аккаунты:</h4>
          <div class="text-body-2 mb-3">
            <strong>Администратор:</strong> admin / password123<br>
            <strong>Менеджер:</strong> manager1 / password123<br>
            <strong class="mt-2 d-block">Пользователи отделов:</strong>
            <span class="d-block mb-1">user_purc1 / password123 (Отдел закупок)</span>
            <span class="d-block mb-1">user_legal1 / password123 (Юридический)</span>
            <span class="d-block mb-1">user_fin1 / password123 (Финансовый)</span>
            <span class="d-block mb-1">user_it1 / password123 (IT отдел)</span>
          </div>

          <v-row class="mt-2">
            <v-col cols="6">
              <v-btn
                variant="outlined"
                size="small"
                @click="fillCredentials('admin')"
              >
                Admin
              </v-btn>
            </v-col>
            <v-col cols="6">
              <v-btn
                variant="outlined"
                size="small"
                @click="fillCredentials('user_purc1')"
              >
                Отдел закупок
              </v-btn>
            </v-col>
            <v-col cols="6">
              <v-btn
                variant="outlined"
                size="small"
                @click="fillCredentials('user_legal1')"
              >
                Юридический
              </v-btn>
            </v-col>
            <v-col cols="6">
              <v-btn
                variant="outlined"
                size="small"
                @click="fillCredentials('user_fin1')"
              >
                Финансовый
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const credentials = ref({
  username: '',
  password: ''
})

const rules = {
  required: value => !!value || 'Обязательное поле',
  username: value => {
    const pattern = /^[a-zA-Z0-9_]+$/
    return pattern.test(value) || 'Только буквы, цифры и подчеркивание'
  },
  password: value => value.length >= 6 || 'Минимум 6 символов'
}

const isFormValid = computed(() => {
  return credentials.value.username.trim() &&
         credentials.value.password.length >= 6
})

async function login() {
  if (!isFormValid.value) return

  const result = await userStore.login(credentials.value)

  if (result.success) {
    router.push('/dashboard')
  }
  // Ошибка будет показана через userStore.error
}

function fillCredentials(username) {
  credentials.value = {
    username: username,
    password: 'password123'
  }
}

onMounted(() => {
  // Если пользователь уже авторизован - перенаправляем
  if (userStore.token) {
    router.push('/dashboard')
  }
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-card {
  max-width: 400px;
  width: 100%;
}

.login-card .v-card-title {
  background: #1976d2;
  color: white;
}

.login-card .v-card-title h2 {
  margin-bottom: 8px;
}

.login-card .v-card-title p {
  margin: 0;
  opacity: 0.9;
}
</style>
