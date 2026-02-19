import { create } from 'zustand';
import { addDays, differenceInDays, startOfToday } from 'date-fns';

export interface Task {
    id: string;
    name: string;
    start: Date;
    end: Date;
    progress: number;
    dependencies: string[];
    color?: string;
}

interface GanttState {
    tasks: Task[];
    zoom: 'day' | 'week' | 'month';
    selectedTaskId: string | null;
    isModalOpen: boolean;
    addTask: (task: Task) => void;
    updateTask: (id: string, updates: Partial<Task>) => void;
    deleteTask: (id: string) => void;
    setZoom: (zoom: 'day' | 'week' | 'month') => void;
    setSelectedTask: (id: string | null) => void;
    setModalOpen: (open: boolean) => void;
}

export const useGanttStore = create<GanttState>((set) => ({
    tasks: [
        {
            id: '1',
            name: 'Initial Project Setup',
            start: startOfToday(),
            end: addDays(startOfToday(), 5),
            progress: 60,
            dependencies: [],
            color: '#6366f1'
        },
        {
            id: '2',
            name: 'Design Interface',
            start: addDays(startOfToday(), 2),
            end: addDays(startOfToday(), 10),
            progress: 20,
            dependencies: ['1'],
            color: '#a855f7'
        }
    ],
    zoom: 'day',
    selectedTaskId: null,
    isModalOpen: false,
    addTask: (task) => set((state) => ({ tasks: [...state.tasks, task], isModalOpen: false })),
    updateTask: (id, updates) => set((state) => {
        const updatedTasks = [...state.tasks];
        const taskIndex = updatedTasks.findIndex((t) => t.id === id);
        if (taskIndex === -1) return state;

        const oldTask = updatedTasks[taskIndex];
        const newTask = { ...oldTask, ...updates };
        updatedTasks[taskIndex] = newTask;

        // Auto-scheduling: if start or end changed, move dependent tasks
        if (updates.start || updates.end) {
            const shiftDependentTasks = (parentId: string, deltaDays: number) => {
                updatedTasks.forEach((t, idx) => {
                    if (t.dependencies.includes(parentId)) {
                        const duration = differenceInDays(t.end, t.start);
                        const newStart = addDays(t.start, deltaDays);
                        const newEnd = addDays(newStart, duration);
                        updatedTasks[idx] = { ...t, start: newStart, end: newEnd };
                        shiftDependentTasks(t.id, deltaDays);
                    }
                });
            };

            const daysMoved = updates.start ? differenceInDays(newTask.start, oldTask.start) : differenceInDays(newTask.end, oldTask.end);
            if (daysMoved !== 0) {
                shiftDependentTasks(id, daysMoved);
            }
        }

        return { tasks: updatedTasks };
    }),
    deleteTask: (id) =>
        set((state) => ({
            tasks: state.tasks.filter((t) => t.id !== id),
        })),
    setZoom: (zoom) => set({ zoom }),
    setSelectedTask: (id) => set({ selectedTaskId: id }),
    setModalOpen: (open) => set({ isModalOpen: open }),
}));
