<template>
  <q-page class="q-pa-md">
    <!-- Dashboard Stats -->
    <q-card class="my-card bg-primary text-white q-mb-md shadow-3" style="border-radius: 16px;">
      <q-card-section horizontal>
        <q-card-section class="col-8">
          <div class="text-h5 text-weight-bold q-mt-sm">Today's Progress</div>
          <div class="text-subtitle1 q-mt-sm">{{ completedTasksCount }} of {{ totalTasksCount }} completed</div>
          <div class="text-caption q-mt-md text-white-8">Keep up the good work!</div>
        </q-card-section>
        
        <q-card-section class="col-4 flex flex-center">
          <q-circular-progress
            show-value
            font-size="16px"
            :value="progressValue"
            size="80px"
            :thickness="0.25"
            color="white"
            track-color="transparent"
            class="q-ma-md text-white shadow-1"
            style="border: 2px solid rgba(255,255,255,0.2); border-radius: 50%"
          >
            {{ progressValue }}%
          </q-circular-progress>
        </q-card-section>
      </q-card-section>
    </q-card>

    <!-- Task List -->
    <div class="text-h6 q-mb-md q-mt-lg text-weight-bold text-grey-8">Tasks</div>
    
    <q-list class="bg-white rounded-borders shadow-2" v-if="tasksStore.tasks.length > 0">
      <q-slide-item 
        v-for="task in sortedTasks" 
        :key="task.id"
        @right="onDeleteTask(task.id)" 
        right-color="negative"
        class="q-my-sm"
      >
        <template v-slot:right>
          <q-icon name="delete" />
          <span class="q-ml-sm">Delete</span>
        </template>

        <q-item clickable v-ripple @click="tasksStore.toggleTaskCompletion(task.id)">
          <q-item-section side>
            <q-checkbox :model-value="task.status === 'completed'" @update:model-value="tasksStore.toggleTaskCompletion(task.id)" />
          </q-item-section>
          
          <q-item-section>
            <q-item-label 
              :class="{'text-strike text-grey-6': task.status === 'completed', 'text-weight-medium': task.status !== 'completed'}"
              class="text-body1"
            >
              {{ task.title }}
            </q-item-label>
            <q-item-label caption v-if="task.dueDate">
              <q-icon name="event" size="14px" class="q-mr-xs"/>
              {{ formatDate(task.dueDate) }}
            </q-item-label>
          </q-item-section>
          
          <q-item-section side>
            <q-badge :color="task.status === 'completed' ? 'positive' : 'warning'" rounded class="q-pa-xs">
              {{ task.status === 'completed' ? 'Done' : 'Pending' }}
            </q-badge>
          </q-item-section>
        </q-item>
        <q-separator inset="item" />
      </q-slide-item>
    </q-list>
    
    <div v-else class="text-center q-pa-xl text-grey-5">
      <q-icon name="task" size="64px" class="q-mb-md" opacity="0.5"/>
      <div class="text-h6">No tasks yet</div>
      <div>Tap the + button to add a task</div>
    </div>

    <!-- Floating Action Button -->
    <q-page-sticky position="bottom-right" :offset="[18, 18]">
      <q-btn fab icon="add" color="accent" class="shadow-4" @click="addTaskDialog = true" />
    </q-page-sticky>

    <!-- Add Task Dialog / Bottom Sheet -->
    <q-dialog v-model="addTaskDialog" position="bottom" full-width>
      <q-card style="border-top-left-radius: 24px; border-top-right-radius: 24px;" class="q-pa-md">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6 text-weight-bold">New Task</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section>
          <q-form @submit="onSubmitTask" class="q-gutter-md">
            <q-input
              v-model="newTask.title"
              label="What needs to be done?"
              outlined
              ref="titleInput"
              autofocus
              color="primary"
              :rules="[val => !!val || 'Task title is required', val => val.length >= 3 || 'Min 3 characters']"
            />
            
            <q-input 
              v-model="newTask.dueDate" 
              label="Due Date (Optional)" 
              outlined
              color="primary"
            >
              <template v-slot:prepend>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                    <q-date v-model="newTask.dueDate" mask="YYYY-MM-DD">
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Close" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
            
            <div class="row justify-end q-mt-lg">
              <q-btn label="Cancel" color="grey" flat v-close-popup class="q-mr-sm" />
              <q-btn label="Create Task" type="submit" color="primary" rounded class="q-px-lg shadow-2"/>
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>

  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTasksStore } from 'src/stores/tasks'
import { date, useQuasar } from 'quasar'

const $q = useQuasar()
const tasksStore = useTasksStore()

const addTaskDialog = ref(false)
const newTask = ref({
  title: '',
  dueDate: ''
})

onMounted(async () => {
  await tasksStore.fetchTasks()
})

const completedTasksCount = computed(() => tasksStore.completedTasks.length)
const totalTasksCount = computed(() => tasksStore.totalTasks)
const progressValue = computed(() => tasksStore.completedPercentage)

// Sort so pending is first, and within pending, sort by due date if exists
const sortedTasks = computed(() => {
  return [...tasksStore.tasks].sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'completed' ? 1 : -1
    }
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate) - new Date(b.dueDate)
    }
    return 0
  })
})

function formatDate(dateString) {
  if (!dateString) return ''
  return date.formatDate(new Date(dateString), 'MMM D, YYYY')
}

async function onSubmitTask() {
  await tasksStore.addTask({
    title: newTask.value.title,
    dueDate: newTask.value.dueDate || null
  })
  
  $q.notify({
    color: 'positive',
    message: 'Task added successfully',
    icon: 'check_circle'
  })
  
  // Reset and close
  newTask.value.title = ''
  newTask.value.dueDate = ''
  addTaskDialog.value = false
}

async function onDeleteTask(taskId) {
  await tasksStore.deleteTask(taskId)
  $q.notify({
    color: 'negative',
    message: 'Task deleted',
    icon: 'delete'
  })
}
</script>

<style scoped>
.my-card {
  background: linear-gradient(135deg, #1976D2 0%, #0D47A1 100%);
}
</style>
