<template>
  <div>
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card>
          <v-card-title>
            <h2>Редактирование контракта #{{ contractId }}</h2>
            <v-spacer></v-spacer>
            <v-btn
              color="primary"
              variant="text"
              :to="{name: 'contract-detail', params: {id: contractId}}"
            >
              Назад к просмотру
            </v-btn>
          </v-card-title>
          <v-card-text>
            <v-alert type="info" class="mb-4">
              Форма редактирования данных контракта.
            </v-alert>

            <v-card variant="outlined" class="pa-4">
              <h4>Функции редактирования:</h4>
              <ul>
                <li>Изменение условий контракта</li>
                <li>Обновление статуса</li>
                <li>Добавление новых документов</li>
                <li>Напоминания о сроках</li>
              </ul>
              <v-chip color="warning" class="mt-2">В разработке</v-chip>
            </v-card>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
const contractId = route.params.id
</script>

<style scoped>
.pa-4 {
  padding: 16px !important;
}
</style>
