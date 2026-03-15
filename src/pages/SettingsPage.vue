<template>
  <q-page class="q-pa-md">
    <div class="text-h6 q-mb-md text-weight-bold text-grey-8">Settings</div>

    <q-list bordered padding class="bg-white rounded-borders shadow-1">
      <q-item tag="label" v-ripple>
        <q-item-section>
          <q-item-label>Theme</q-item-label>
          <q-item-label caption>Toggle dark mode</q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-toggle v-model="darkMode" @update:model-value="toggleDarkMode" color="primary" />
        </q-item-section>
      </q-item>

      <q-separator />

      <q-item tag="label" v-ripple>
        <q-item-section>
          <q-item-label>Notifications</q-item-label>
          <q-item-label caption>Enable push notifications (coming soon)</q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-toggle v-model="notifications" disable color="primary" />
        </q-item-section>
      </q-item>
    </q-list>
    
    <div class="q-mt-xl text-center text-grey-5">
      <q-icon name="offline_bolt" size="32px" class="q-mb-sm" />
      <div>GoDo Tasks - Offline First Mode</div>
      <div class="text-caption">v1.0.0</div>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useTasksStore } from 'src/stores/tasks'

const tasksStore = useTasksStore()
const darkMode = ref(tasksStore.preferences.darkMode)
const notifications = ref(false)

function toggleDarkMode(val) {
  tasksStore.setDarkMode(val)
}
</script>
