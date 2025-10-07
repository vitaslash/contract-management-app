<template>
  <div>
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card>
          <v-card-title>
            <h2>Детали контракта #{{ contractId }}</h2>
            <v-spacer></v-spacer>
            <v-btn
              color="primary"
              variant="text"
              :to="{name: 'contract-edit', params: {id: contractId}}"
            >
              <v-icon start>mdi-pencil</v-icon>
              Изменить
            </v-btn>
          </v-card-title>
          <v-card-text>
            <v-alert type="info" class="mb-4">
              Детальная информация о контракте. Здесь отображаются все данные контракта и связанные документы.
            </v-alert>

            <v-row>
              <v-col cols="12" md="6">
                <v-card variant="outlined" class="pa-4">
                  <h4>Основная информация</h4>
                  <p><strong>ID контракта:</strong> {{ contractId }}</p>
                  <p><strong>Статус:</strong> <v-chip color="success" size="small">Активный</v-chip></p>
                  <p><strong>Создан:</strong> {{ new Date().toLocaleDateString('ru') }}</p>
                </v-card>
              </v-col>

              <v-col cols="12" md="6">
                <v-card variant="outlined" class="pa-4">
                  <h4>Связанные документы</h4>
                  <p class="text-caption">Документы будут загружены здесь</p>
                  <v-chip color="warning">В разработке</v-chip>
                </v-card>
              </v-col>
            </v-row>

            <v-alert type="warning" class="mt-4">
              Полная функциональность страницы контракта будет реализована в следующих этапах разработки.
            </v-alert>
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
