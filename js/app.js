class App {
    constructor() {
        this.tasks = GanttStorage.getTasks();
        this.chart = new GanttChart('gantt-container', this.tasks, this.handleUpdate.bind(this));

        this.tableBody = document.getElementById('task-table-body');
        this.tableScroll = document.getElementById('table-scroll');
        this.ganttScroll = null;

        this.modal = document.getElementById('task-modal');
        this.taskForm = document.getElementById('task-form');
        this.currentEditingId = null;

        this.init();
    }

    init() {
        this.renderTable();
        this.setupScrollSync();
        this.setupEventListeners();
        this.updatePredecessorOptions();
    }

    handleZoom(e, zoom) {
        this.chart.setZoom(zoom);
        const buttons = ['zoom-day', 'zoom-week', 'zoom-month'];
        buttons.forEach(id => {
            const btn = document.getElementById(id);
            if (id === `zoom-${zoom}`) {
                btn.style.background = '';
                btn.style.border = '';
            } else {
                btn.style.background = 'transparent';
                btn.style.border = 'none';
            }
        });
    }

    handleUpdate(id, updates) {
        if (updates.addDependency) {
            const task = this.tasks.find(t => t.id === id);
            if (!task.dependencies.includes(updates.addDependency)) {
                updates.dependencies = [...task.dependencies, updates.addDependency];
                delete updates.addDependency;
            } else {
                return;
            }
        }

        this.tasks = GanttStorage.updateTask(id, updates, this.tasks);
        this.chart.updateTasks(this.tasks);
        this.renderTable();
        this.updatePredecessorOptions();
    }

    renderTable() {
        this.tableBody.innerHTML = this.tasks.map(task => `
            <div class="table-row" data-id="${task.id}" onclick="window.SmartGanttApp.openModal('${task.id}')">
                <div class="table-cell" style="width: 200px; cursor: pointer">
                    <span style="font-weight: 500">${task.name}</span>
                </div>
                <div class="table-cell" style="width: 100px; font-size: 0.75rem; color: var(--text-muted)">
                    ${task.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div class="table-cell" style="width: 100px">
                    <div style="display: flex; align-items: center; gap: 0.5rem">
                        <span style="font-size: 0.75rem; color: var(--text-muted); min-width: 2.5rem">${task.progress}%</span>
                    </div>
                </div>
            </div>
        `).join('') + '<div style="height: 200px"></div>';
    }

    setupScrollSync() {
        this.ganttScroll = document.getElementById('gantt-scroll-container');
        let isSyncing = false;

        this.tableScroll.onscroll = () => {
            if (isSyncing) return;
            isSyncing = true;
            this.ganttScroll.scrollTop = this.tableScroll.scrollTop;
            setTimeout(() => isSyncing = false, 50);
        };

        this.ganttScroll.onscroll = () => {
            if (isSyncing) return;
            isSyncing = true;
            this.tableScroll.scrollTop = this.ganttScroll.scrollTop;
            setTimeout(() => isSyncing = false, 50);
        };
    }

    openModal(id = null) {
        this.currentEditingId = id;
        const task = id ? this.tasks.find(t => t.id === id) : null;

        document.getElementById('modal-task-name').value = task ? task.name : '';
        document.getElementById('modal-task-start').value = task ? task.start.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];

        const duration = task ? Math.round((task.end.getTime() - task.start.getTime()) / (24 * 60 * 60 * 1000)) : 5;
        document.getElementById('modal-task-duration').value = duration;

        document.getElementById('modal-task-predecessor').value = (task && task.dependencies.length > 0) ? task.dependencies[0] : '';
        document.getElementById('delete-task-btn').style.display = id ? 'block' : 'none';

        this.modal.style.display = 'flex';
    }

    closeModal() {
        this.modal.style.display = 'none';
        this.currentEditingId = null;
    }

    updatePredecessorOptions() {
        const select = document.getElementById('modal-task-predecessor');
        const currentValue = select.value;
        select.innerHTML = '<option value="">None</option>' +
            this.tasks.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
        select.value = currentValue;
    }

    setupEventListeners() {
        document.getElementById('add-task-btn').onclick = () => this.openModal();
        document.getElementById('close-modal').onclick = () => this.closeModal();

        this.modal.onclick = (e) => {
            if (e.target === this.modal) this.closeModal();
        };

        this.taskForm.onsubmit = (e) => {
            e.preventDefault();
            const name = document.getElementById('modal-task-name').value;
            const startStr = document.getElementById('modal-task-start').value;
            const duration = parseInt(document.getElementById('modal-task-duration').value);
            const predecessorId = document.getElementById('modal-task-predecessor').value;

            const start = new Date(startStr);
            const end = new Date(start.getTime() + duration * 24 * 60 * 60 * 1000);

            const updates = {
                name,
                start,
                end,
                dependencies: predecessorId ? [predecessorId] : []
            };

            if (this.currentEditingId) {
                this.handleUpdate(this.currentEditingId, updates);
            } else {
                const newTask = {
                    id: Date.now().toString(),
                    name,
                    start,
                    end,
                    progress: 0,
                    dependencies: predecessorId ? [predecessorId] : [],
                    color: `hsl(${Math.random() * 360}, 70%, 60%)`
                };
                this.tasks.push(newTask);
                GanttStorage.saveTasks(this.tasks);
                this.chart.updateTasks(this.tasks);
                this.renderTable();
                this.updatePredecessorOptions();
            }
            this.closeModal();
        };

        document.getElementById('delete-task-btn').onclick = () => {
            if (this.currentEditingId && confirm('Are you sure you want to delete this task?')) {
                this.tasks = this.tasks.filter(t => t.id !== this.currentEditingId);
                // Also remove it from dependencies
                this.tasks = this.tasks.map(t => ({
                    ...t,
                    dependencies: t.dependencies.filter(d => d !== this.currentEditingId)
                }));
                GanttStorage.saveTasks(this.tasks);
                this.chart.updateTasks(this.tasks);
                this.renderTable();
                this.updatePredecessorOptions();
                this.closeModal();
            }
        };

        document.getElementById('new-chart-btn').onclick = () => {
            if (confirm('Create new chart? This will clear all current tasks.')) {
                this.tasks = [];
                GanttStorage.saveTasks(this.tasks);
                this.chart.updateTasks(this.tasks);
                this.renderTable();
                this.updatePredecessorOptions();
            }
        };

        document.getElementById('export-btn').onclick = () => {
            const csv = [
                ['ID', 'Name', 'Start', 'End', 'Progress', 'Dependencies'],
                ...this.tasks.map(t => [t.id, t.name, t.start.toISOString(), t.end.toISOString(), t.progress, t.dependencies.join('|')])
            ].map(row => row.join(',')).join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'gantt_tasks.csv';
            a.click();
        };

        document.getElementById('png-export-btn').onclick = () => this.exportToPNG();

        document.getElementById('zoom-day').onclick = (e) => this.handleZoom(e, 'day');
        document.getElementById('zoom-week').onclick = (e) => this.handleZoom(e, 'week');
        document.getElementById('zoom-month').onclick = (e) => this.handleZoom(e, 'month');
    }

    async exportToPNG() {
        const svg = document.querySelector('#gantt-container svg');
        if (!svg) return;

        const xml = new XMLSerializer().serializeToString(svg);
        const svg64 = btoa(xml);
        const b64Start = 'data:image/svg+xml;base64,';
        const image64 = b64Start + svg64;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = () => {
            canvas.width = svg.getAttribute('width');
            canvas.height = svg.getAttribute('height');
            ctx.fillStyle = '#0f172a'; // Background color
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);

            const url = canvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = url;
            a.download = 'smart_gantt.png';
            a.click();
        };
        img.src = image64;
    }
}

window.SmartGanttApp = new App();
