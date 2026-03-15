import Dexie from 'dexie';

export const db = new Dexie('TaskManagerDB');

// Definisikan versi dan skema (hanya field yang akan di-index yang perlu ditulis di sini)
db.version(1).stores({
  tasks: '++id, title, status, dueDate, createdAt', // ++id is auto-increment
  preferences: 'id', // id bisa berupa string tunggal seperti 'default'
  syncQueue: '++id, action, entity, payload' // Opsional untuk sync ke backend
});
