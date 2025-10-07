<template>
  <div>
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card>
          <v-card-title>
            <h2>Управление документами</h2>
          </v-card-title>
          <v-card-text>
            <v-alert type="info" class="mb-4">
              <strong>Функциональность:</strong> Загрузка, просмотр и управление документами контрактов
            </v-alert>

            <v-row>
              <v-col cols="12" md="4">
                <v-card variant="outlined" class="pa-4">
                  <v-icon size="48" color="primary" class="mb-2">mdi-file-upload</v-icon>
                  <h4>Загрузка документов</h4>
                  <p>Загружать файлы к контрактам</p>
                  <v-chip color="warning">В разработке</v-chip>
                </v-card>
              </v-col>

              <v-col cols="12" md="4">
                <v-card variant="outlined" class="pa-4">
                  <v-icon size="48" color="success" class="mb-2">mdi-file-document-multiple</v-icon>
                  <h4>Просмотр файлов</h4>
                  <p>Браузер документов</p>
                  <v-chip color="warning">В разработке</v-chip>
                </v-card>
              </v-col>

              <v-col cols="12" md="4">
                <v-card variant="outlined" class="pa-4">
                  <v-icon size="48" color="info" class="mb-2">mdi-file-search</v-icon>
                  <h4>Поиск документов</h4>
                  <p>Поиск по имени, типу, дате</p>
                  <v-chip color="warning">В разработке</v-chip>
                </v-card>
              </v-col>
            </v-row>

            <v-divider class="my-6"></v-divider>

            <v-row>
              <v-col cols="12">
                <v-card variant="outlined">
                  <v-card-title>Статус API</v-card-title>
                  <v-card-text>
                    <v-alert v-if="apiStatus.success" type="success" class="mb-2">
                      ✅ Backend API доступно
                    </v-alert>
                    <v-alert v-else-if="apiStatus.error" type="error" class="mb-2">
                      ❌ Ошибка соединения с API
                    </v-alert>
                    <v-alert v-else type="warning" class="mb-2">
                      ⚠️ Проверяем соединение...
                    </v-alert>

                    <div class="text-caption">
                      Последняя проверка: {{ lastCheck }}
                    </div>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const apiStatus = ref({
  success: null,
  error: null
})

const lastCheck = ref('Не проверялось')

async function checkApiHealth() {
  try {
    const response = await axios.get('/api/health')
    if (response.status === 200) {
      apiStatus.value = { success: true, error: null }
    } else {
      apiStatus.value = { success: false, error: 'Неверный статус ответа' }
    }
  } catch (error) {
    apiStatus.value = { success: false, error: error.message }
    console.error('Ошибка проверки API:', error)
  }
  lastCheck.value = new Date().toLocaleTimeString('ru')
}

onMounted(() => {
  checkApiHealth()

  // Проверяем API каждые 30 секунд
  setInterval(checkApiHealth, 30000)
})
</script>

<style scoped>
.pa-4 {
  padding: 16px !important;
}

.mb-2 {
  margin-bottom: 8px;
}
</style>
