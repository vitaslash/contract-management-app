<template>
  <v-app>
    <v-navigation-drawer
      v-model="drawer"
      :rail="rail"
      permanent
      @click="rail = false"
      v-if="userStore.token"
    >
      <v-list-item
        prepend-avatar="https://randomuser.me/api/portraits/men/85.jpg"
        :title="userStore.user?.first_name + ' ' + userStore.user?.last_name"
        :subtitle="userStore.user?.role"
      ></v-list-item>

      <v-divider></v-divider>

      <v-list density="compact" nav>
        <v-list-item
          title="Главная"
          :value="dashboard"
          router-link
          :to="{name: 'dashboard'}"
        ></v-list-item>

        <v-list-item
          title="Контракты"
          router-link
          :to="{name: 'contracts'}"
        ></v-list-item>

        <v-list-item
          title="Документы"
          router-link
          :to="{name: 'documents'}"
        ></v-list-item>
      </v-list>

      <v-list-item class="mt-auto" @click="logout">
        <template v-slot:prepend>
          <v-icon>mdi-logout</v-icon>
        </template>
        <v-list-item-title>Выход</v-list-item-title>
      </v-list-item>
    </v-navigation-drawer>

    <v-main>
      <!-- Если пользователь не авторизован - показать страницу входа -->
      <router-view v-if="!userStore.token" />
      <!-- Если авторизован - показать основной интерфейс -->
      <v-container fluid v-else>
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const drawer = ref(true)
const rail = ref(false)
const router = useRouter()
const userStore = useUserStore()

async function logout() {
  await userStore.logout()
  router.push('/login')
}

onMounted(async () => {
  await userStore.checkAuth()
})
</script>

<style scoped>
.mt-auto {
  margin-top: auto;
}
</style>
