import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Mode = 'focus' | 'shortBreak' | 'longBreak';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
}

export interface Stats {
  date: string;
  cycles: number;
  focusTime: number;
}

interface FocusState {
  // Estado de duraciones
  durations: Record<Mode, number>;
  setDurations: (durations: Record<Mode, number>) => void;

  // Estado de tareas
  tasks: Task[];
  setTasks: (tasks: Task[]) => void; // Para reordenar o sobreescribir
  addTask: (title: string, description?: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  updateTask: (id: string, title: string, description?: string) => void;
  clearCompletedTasks: () => void;

  // Estado de estadísticas (reemplaza 'zenith-stats')
  stats: Stats;
  updateStats: (mode: Mode, duration: number) => void; // Aumenta los ciclos/tiempo

  // Estado del widget (metas diarias y notas)
  dailyGoal: number;
  setDailyGoal: (goal: number) => void;
  note: string;
  setNote: (note: string) => void;

  // Utilidad para reiniciar estadísticas del día
  resetDailyStats: () => void;
}

const getTodayString = () => new Date().toDateString();

export const useFocusStore = create<FocusState>()(
  persist(
    (set) => ({
      // Estado Inicial
      durations: { focus: 25, shortBreak: 5, longBreak: 15 },
      tasks: [
        { id: '1', title: "Review pull requests", description: "Look out for memory leaks.", completed: false },
        { id: '2', title: "Prepare weekly update", completed: false },
        { id: '3', title: "Daily standup notes", completed: true },
      ],
      stats: { date: getTodayString(), cycles: 0, focusTime: 0 },
      dailyGoal: 4,
      note: "",

      // Acciones de Duraciones
      setDurations: (durations) => set({ durations }),

      // Acciones de Tareas
      setTasks: (tasks) => set({ tasks }),
      addTask: (title, description = "") => set((state) => ({
        tasks: [{ id: Date.now().toString(), title, description, completed: false }, ...state.tasks]
      })),
      toggleTask: (id) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
      })),
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter(t => t.id !== id)
      })),
      updateTask: (id, title, description) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, title, description } : t)
      })),
      clearCompletedTasks: () => set((state) => ({
        tasks: state.tasks.filter(t => !t.completed)
      })),

      // Acciones de Estadísticas
      updateStats: (mode, duration) => set((state) => {
        const today = getTodayString();
        // Si cambió el día, reiniciamos antes de sumar
        let currentStats = state.stats;
        if (currentStats.date !== today) {
          currentStats = { date: today, cycles: 0, focusTime: 0 };
        }

        if (mode === 'focus') {
          return {
            stats: {
              ...currentStats,
              cycles: currentStats.cycles + 1,
              focusTime: currentStats.focusTime + duration,
            }
          };
        }
        
        return { stats: currentStats }; // Solo actualizamos la fecha si no es focus
      }),

      // Acciones de Metas y Notas
      setDailyGoal: (goal) => set({ dailyGoal: goal }),
      setNote: (note) => set({ note }),

      // Utilidad general
      resetDailyStats: () => set((state) => ({
        stats: { date: getTodayString(), cycles: 0, focusTime: 0 }
      }))
    }),
    {
      name: 'focus-app-storage', // Nombre de la key en localStorage
    }
  )
);
