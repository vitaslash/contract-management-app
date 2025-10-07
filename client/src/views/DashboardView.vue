<template>
  <div>
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card>
          <v-card-title>
            <h2>Главная панель</h2>
          </v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" md="6" lg="3">
                <v-card variant="outlined">
                  <v-card-text class="text-center">
                    <v-icon size="48" color="primary">mdi-account</v-icon>
                    <h3>{{ userStore.userFullName }}</h3>
                    <p>{{ userStore.userDepartment?.name || 'Не указан' }}</p>
                    <v-chip :color="getRoleColor(userStore.userRole)" size="small">
                      {{ getRoleText(userStore.userRole) }}
                    </v-chip>
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="6" lg="3">
                <v-card variant="outlined">
                  <v-card-text class="text-center">
                    <v-icon size="48" color="success">mdi-check-circle</v-icon>
                    <h3>{{ userStore.userRole === 'admin' ? 'Неограниченный' : 'Ограниченный' }}</h3>
                    <p>Доступ к контрактам</p>
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="6" lg="3">
                <v-card variant="outlined" class="clickable-card" @click="$router.push('/contracts')">
                  <v-card-text class="text-center">
                    <v-icon size="48" color="info">mdi-file-document-multiple</v-icon>
                    <h3>Контракты</h3>
                    <p>Управление договорами</p>
                    <v-btn color="primary" size="small">Перейти</v-btn>
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12" md="6" lg="3">
                <v-card variant="outlined" class="clickable-card" @click="$router.push('/documents')">
                  <v-card-text class="text-center">
                    <v-icon size="48" color="warning">mdi-file-upload</v-icon>
                    <h3>Документы</h3>
                    <p>Загрузка файлов</p>
                    <v-btn color="primary" size="small">Перейти</v-btn>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title>Последние действия</v-card-title>
          <v-card-text>
            <v-timeline>
              <v-timeline-item>
                <div class="text-body-1">Вход в систему выполнен</div>
                <div class="text-caption">{{ new Date().toLocaleString('ru') }}</div>
              </v-timeline-item>
              <v-timeline-item>
                <div class="text-body-1">Добро пожаловать в систему управления контрактами</div>
                <div class="text-caption">Теперь</div>
              </v-timeline-item>
            </v-timeline>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

function getRoleColor(role) {
  switch (role) {
    case 'admin':
      return 'error'
    case 'contract_manager':
      return 'warning'
    case 'department_user':
      return 'success'
    default:
      return 'grey'
  }
}

function getRoleText(role) {
  switch (role) {
    case 'admin':
      return 'Администратор'
    case 'contract_manager':
      return 'Менеджер контрактов'
    case 'department_user':
      return 'Пользователь'
    default:
      return role
  }
}
</script>

<style scoped>
.clickable-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.clickable-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}
</style>
