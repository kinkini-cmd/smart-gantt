const DEFAULT_TASKS = [
    {
        id: '1',
        name: 'Initial Project Setup',
        start: new Date(new Date().setHours(0, 0, 0, 0)),
        end: new Date(new Date(new Date().setHours(0, 0, 0, 0)).getTime() + 5 * 24 * 60 * 60 * 1000),
        progress: 60,
        dependencies: [],
        color: '#8b5cf6'
    },
    {
        id: '2',
        name: 'Design Interface',
        start: new Date(new Date(new Date().setHours(0, 0, 0, 0)).getTime() + 2 * 24 * 60 * 60 * 1000),
        end: new Date(new Date(new Date().setHours(0, 0, 0, 0)).getTime() + 10 * 24 * 60 * 60 * 1000),
        progress: 20,
        dependencies: ['1'],
        color: '#ec4899'
    }
];

class Storage {
    static getTasks() {
        const tasks = localStorage.getItem('smart_gantt_tasks');
        if (!tasks) return DEFAULT_TASKS;
        return JSON.parse(tasks).map(t => ({
            ...t,
            start: new Date(t.start),
            end: new Date(t.end)
        }));
    }

    static saveTasks(tasks) {
        localStorage.setItem('smart_gantt_tasks', JSON.stringify(tasks));
    }

    static updateTask(id, updates, tasks) {
        const updatedTasks = [...tasks];
        const taskIndex = updatedTasks.findIndex(t => t.id === id);
        if (taskIndex === -1) return updatedTasks;

        const oldTask = updatedTasks[taskIndex];
        const newTask = { ...oldTask, ...updates };
        updatedTasks[taskIndex] = newTask;

        // Auto-scheduling
        if (updates.start || updates.end) {
            const shiftDependentTasks = (parentId, deltaMs) => {
                updatedTasks.forEach((t, idx) => {
                    if (t.dependencies.includes(parentId)) {
                        const newStart = new Date(t.start.getTime() + deltaMs);
                        const newEnd = new Date(t.end.getTime() + deltaMs);
                        updatedTasks[idx] = { ...t, start: newStart, end: newEnd };
                        shiftDependentTasks(t.id, deltaMs);
                    }
                });
            };

            const deltaMs = updates.start
                ? newTask.start.getTime() - oldTask.start.getTime()
                : newTask.end.getTime() - oldTask.end.getTime();

            if (deltaMs !== 0) {
                shiftDependentTasks(id, deltaMs);
            }
        }

        this.saveTasks(updatedTasks);
        return updatedTasks;
    }
}

window.GanttStorage = Storage;
