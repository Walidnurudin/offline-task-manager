import { defineStore } from 'pinia';
import { db } from 'src/db';
import { toRaw } from 'vue';
import { Dark } from 'quasar';

export const useTasksStore = defineStore('tasks', {
  state: () => ({
    tasks: [],
    preferences: {
      id: 'default',
      darkMode: false,
      sortBy: 'dueDate',
    }
  }),

  getters: {
    pendingTasks: (state) => state.tasks.filter(t => t.status === 'pending'),
    completedTasks: (state) => state.tasks.filter(t => t.status === 'completed'),
    totalTasks: (state) => state.tasks.length,
    completedPercentage: (state) => {
      if (state.tasks.length === 0) return 0;
      return Math.round((state.tasks.filter(t => t.status === 'completed').length / state.tasks.length) * 100);
    }
  },

  actions: {
    async initStore() {
      // Ambil tugas
      await this.fetchTasks();
      
      // Ambil preferensi
      const prefs = await db.preferences.get('default');
      if (prefs) {
        this.preferences = prefs;
        Dark.set(prefs.darkMode);
      } else {
        // Simpan default jika belum ada
        await db.preferences.add(toRaw(this.preferences));
        Dark.set(this.preferences.darkMode);
      }
    },

    async fetchTasks() {
      const tasks = await db.tasks.toArray();
      this.tasks = tasks;
    },

    async addTask(task) {
      const newTask = {
        ...task,
        status: 'pending',
        createdAt: new Date().getTime()
      };
      
      // Simpan ke Dexie.js terlebih dahulu agar dapat ID
      const id = await db.tasks.add(toRaw(newTask));
      newTask.id = id;
      
      // Kemudian update state
      this.tasks.push(newTask);
    },

    async updateTask(updatedTask) {
      const index = this.tasks.findIndex(t => t.id === updatedTask.id);
      if (index !== -1) {
        this.tasks[index] = { ...this.tasks[index], ...updatedTask };
        // Gunakan toRaw agar Dexie mendapatkan objek murni (bukan Proxy)
        await db.tasks.put(toRaw(this.tasks[index]));
      }
    },

    async deleteTask(taskId) {
      this.tasks = this.tasks.filter(t => t.id !== taskId);
      await db.tasks.delete(taskId);
    },

    async toggleTaskCompletion(taskId) {
      const task = this.tasks.find(t => t.id === taskId);
      if (task) {
        task.status = task.status === 'completed' ? 'pending' : 'completed';
        await this.updateTask(task);
      }
    },

    async setDarkMode(val) {
      this.preferences.darkMode = val;
      Dark.set(val);
      await db.preferences.put(toRaw(this.preferences));
    }
  }
});
