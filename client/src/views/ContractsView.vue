<template>
  <div>
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card>
          <v-card-title>
            <h2>Управление контрактами</h2>
            <v-spacer></v-spacer>
            <v-btn
              color="primary"
              router-link
              :to="{name: 'contract-create'}"
              size="small"
            >
              <v-icon start>mdi-plus</v-icon>
              Новый контракт
            </v-btn>
          </v-card-title>
          <v-card-text>
            <v-alert type="info" class="mb-4">
              <strong>Список контрактов:</strong> Просмотр, редактирование и управление договорами вашей организации
            </v-alert>

            <!-- Список контрактов -->
            <v-skeleton-loader
              v-if="loading"
              type="table"
            ></v-skeleton-loader>

            <v-table v-else-if="contracts.length > 0">
              <thead>
                <tr>
                  <th>Номер контракта</th>
                  <th>Партнер</th>
                  <th>Отдел</th>
                  <th>Статус</th>
                  <th>Сумма</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="contract in contracts" :key="contract.id">
                  <td>{{ contract.contract_number }}</td>
                  <td>{{ contract.partner }}</td>
                  <td>{{ contract.department?.name || 'Не указан' }}</td>
                  <td>
                    <v-chip
                      :color="getStatusColor(contract.status)"
                      size="small"
                    >
                      {{ getStatusText(contract.status) }}
                    </v-chip>
                  </td>
                  <td>{{ contract.amount }} ₽</td>
                  <td>
                    <v-btn
                      variant="text"
                      size="small"
                      :to="{name: 'contract-detail', params: {id: contract.id}}"
                    >
                      Просмотр
                    </v-btn>
                    <v-btn
                      variant="text"
                      size="small"
                      color="warning"
                      :to="{name: 'contract-edit', params: {id: contract.id}}"
                    >
                      Изменить
                    </v-btn>
                  </td>
                </tr>
              </tbody>
            </v-table>

            <!-- Пустое состояние -->
            <v-alert v-else type="warning" class="mt-4">
              Контракты не найдены. Это могут быть данные заполненные в сеед файле или через API.
            </v-alert>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Карточки статистики -->
    <v-row class="mb-6">
      <v-col cols="12" md="3">
        <v-card variant="outlined">
          <v-card-text class="text-center">
            <v-icon size="48" color="primary">mdi-file-document-multiple</v-icon>
            <h3>{{ contracts.length }}</h3>
            <p>Всего контрактов</p>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="3">
        <v-card variant="outlined">
          <v-card-text class="text-center">
            <v-icon size="48" color="success">mdi-check-circle</v-icon>
            <h3>{{ contracts.filter(c => c.status === 'active').length }}</h3>
            <p>Активных</p>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="3">
        <v-card variant="outlined">
          <v-card-text class="text-center">
            <v-icon size="48" color="warning">mdi-clock-outline</v-icon>
            <h3>{{ contracts.filter(c => c.status === 'pending').length }}</h3>
            <p>Ожидают</p>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="3">
        <v-card variant="outlined">
          <v-card-text class="text-center">
            <v-icon size="48" color="error">mdi-alert-circle</v-icon>
            <h3>{{ contracts.filter(c => c.status === 'expired').length }}</h3>
            <p>Истекших</p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const contracts = ref([])
const loading = ref(true)

async function loadContracts() {
  try {
    const response = await axios.get('/api/contracts')
    if (response.data.success) {
      contracts.value = response.data.data.contracts
    }
  } catch (error) {
    console.error('Ошибка загрузки контрактов:', error)
    // Можно добавить уведомление об ошибке
  } finally {
    loading.value = false
  }
}

function getStatusColor(status) {
  switch (status) {
    case 'active': return 'success'
    case 'pending': return 'warning'
    case 'expired': return 'error'
    default: return 'grey'
  }
}

function getStatusText(status) {
  switch (status) {
    case 'active': return 'Активный'
    case 'pending': return 'Ожидает'
    case 'expired': return 'Истек'
    default: return status
  }
}

onMounted(() => {
  loadContracts()
})
</script>
