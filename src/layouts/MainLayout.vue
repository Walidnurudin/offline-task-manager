<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title>
          GoDo Tasks
        </q-toolbar-title>

        <q-btn 
          flat 
          round 
          dense 
          :icon="isOffline ? 'cloud_off' : 'cloud_done'" 
          :color="isOffline ? 'warning' : 'white'"
        >
          <q-tooltip>{{ isOffline ? 'Offline Mode' : 'Online & Synced' }}</q-tooltip>
        </q-btn>
      </q-toolbar>
      
      <!-- Banner for offline state -->
      <q-banner v-if="isOffline" inline-actions rounded class="bg-orange text-white" dense>
        You are currently offline. Changes are saved locally.
      </q-banner>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
    >
      <q-list>
        <q-item-label
          header
        >
          Navigation
        </q-item-label>

        <q-item clickable v-ripple to="/" exact>
          <q-item-section avatar>
            <q-icon name="checklist" />
          </q-item-section>
          <q-item-section>My Tasks</q-item-section>
        </q-item>
        
        <q-item clickable v-ripple to="/settings" exact>
          <q-item-section avatar>
            <q-icon name="settings" />
          </q-item-section>
          <q-item-section>Settings</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container class="bg-grey-1">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useTasksStore } from 'src/stores/tasks'

const tasksStore = useTasksStore()
const leftDrawerOpen = ref(false)
const isOffline = ref(!navigator.onLine)

function updateOnlineStatus() {
  isOffline.value = !navigator.onLine
}

onMounted(async () => {
  window.addEventListener('online', updateOnlineStatus)
  window.addEventListener('offline', updateOnlineStatus)
  await tasksStore.initStore()
})

onUnmounted(() => {
  window.removeEventListener('online', updateOnlineStatus)
  window.removeEventListener('offline', updateOnlineStatus)
})

function toggleLeftDrawer () {
  leftDrawerOpen.value = !leftDrawerOpen.value
}
</script>
