<template>
  <div>
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card>
          <v-card-title>
            <h2>Создание нового контракта</h2>
          </v-card-title>
          <v-card-text>
            <v-alert type="info" class="mb-4">
              Форма создания нового контракта с автоматическим назначением вашего отдела.
            </v-alert>

            <v-card variant="outlined" class="pa-4">
              <h4>Функции:</h4>
              <ul>
                <li>Заполнение данных контракта</li>
                <li>Выбор отвественного отдела</li>
                <li>Загрузка первичных документов</li>
                <li>Установка сроков действия</li>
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
// Плейсхолдер для страницы создания контракта
</script>

<style scoped>
.pa-4 {
  padding: 16px !important;
}
</style>
