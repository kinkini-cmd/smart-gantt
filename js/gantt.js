const ROW_HEIGHT = 48;
const HEADER_HEIGHT = 60;

class GanttChart {
    constructor(containerId, tasks, onUpdate) {
        this.container = document.getElementById(containerId);
        this.tasks = tasks;
        this.onUpdate = onUpdate;
        this.zoom = 'day';
        this.columnWidth = 40;

        this.projectStart = new Date(new Date().setHours(0, 0, 0, 0));
        this.projectStart.setDate(this.projectStart.getDate() - 5);
        this.projectEnd = new Date(this.projectStart);
        this.projectEnd.setDate(this.projectEnd.getDate() + 60);

        this.dragging = null;
        this.init();
    }

    setZoom(zoom) {
        this.zoom = zoom;
        this.columnWidth = zoom === 'day' ? 40 : zoom === 'week' ? 120 : 300;
        this.render();
    }

    init() {
        this.render();
        this.setupEvents();
    }

    getTaskX(date) {
        const diff = date.getTime() - this.projectStart.getTime();
        return (diff / (24 * 60 * 60 * 1000)) * this.columnWidth;
    }

    getTaskWidth(start, end) {
        const diff = end.getTime() - start.getTime();
        return Math.max(diff / (24 * 60 * 60 * 1000), 1) * this.columnWidth;
    }

    render() {
        const totalWidth = (this.projectEnd.getTime() - this.projectStart.getTime()) / (24 * 60 * 60 * 1000) * this.columnWidth;
        const items = [];
        let curr = new Date(this.projectStart);

        if (this.zoom === 'day') {
            while (curr <= this.projectEnd) {
                items.push(new Date(curr));
                curr.setDate(curr.getDate() + 1);
            }
        } else if (this.zoom === 'week') {
            while (curr <= this.projectEnd) {
                items.push(new Date(curr));
                curr.setDate(curr.getDate() + 7);
            }
        } else { // month
            while (curr <= this.projectEnd) {
                items.push(new Date(curr));
                curr.setMonth(curr.getMonth() + 1);
            }
        }

        this.container.innerHTML = `
            <div class="gantt-timeline-pane">
                <div style="height: ${HEADER_HEIGHT}px; border-bottom: 1px solid var(--glass-border); overflow: hidden; background: rgba(0,0,0,0.2)">
                    <div style="display: flex; width: ${totalWidth}px">
                        ${items.map(item => `
                            <div class="timeline-header-cell" style="width: ${this.zoom === 'day' ? this.columnWidth : this.zoom === 'week' ? this.columnWidth : this.columnWidth}px; border-right: 1px solid rgba(255,255,255,0.05); height: ${HEADER_HEIGHT}px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 0.7rem; color: var(--text-muted); gap: 2px">
                                <span style="font-weight: 800; color: var(--text-main); font-size: 0.85rem">${this.zoom === 'month' ? item.toLocaleString('default', { month: 'long' }) : item.getDate()}</span>
                                <span style="text-transform: uppercase; font-weight: 600; font-size: 0.6rem">${this.zoom === 'month' ? item.getFullYear() : item.toLocaleString('default', { month: 'short' })}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div id="gantt-scroll-container" class="scroll-sync-container" style="flex:1; overflow: auto; position: relative; background: var(--bg-mesh); background-size: cover">
                    <div style="width: ${totalWidth}px; height: ${this.tasks.length * ROW_HEIGHT + 200}px; position: relative">
                        <!-- Today Marker -->
                        <div style="position: absolute; top: 0; bottom: 0; left: ${this.getTaskX(new Date())}px; width: 2px; background: var(--secondary); z-index: 10; pointer-events: none">
                            <div style="position: sticky; top: 10px; background: var(--secondary); color: white; font-size: 0.6rem; padding: 2px 6px; border-radius: 4px; font-weight: 800; margin-left: -24px">TODAY</div>
                        </div>

                        <svg width="${totalWidth}" height="${this.tasks.length * ROW_HEIGHT + 200}" style="position: absolute; top:0; left:0">
                            <defs>
                                <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
                                    <feOffset dx="0" dy="2" result="offsetblur" />
                                    <feComponentTransfer><feFuncA type="linear" slope="0.5"/></feComponentTransfer>
                                    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
                                </filter>
                            </defs>
                            
                            <!-- Dependency Lines -->
                            ${this.tasks.flatMap(task =>
            task.dependencies.map(depId => this.renderDependencyLine(depId, task.id))
        ).join('')}

                            ${this.tasks.map((task, index) => this.renderTaskBar(task, index)).join('')}
                        </svg>
                    </div>
                </div>
            </div>
        `;
    }

    renderDependencyLine(fromId, toId) {
        const fromTask = this.tasks.find(t => t.id === fromId);
        const toTask = this.tasks.find(t => t.id === toId);
        if (!fromTask || !toTask) return '';

        const x1 = this.getTaskX(fromTask.end);
        const y1 = this.tasks.indexOf(fromTask) * ROW_HEIGHT + 40 + 14;
        const x2 = this.getTaskX(toTask.start);
        const y2 = this.tasks.indexOf(toTask) * ROW_HEIGHT + 40 + 14;

        const cp1x = x1 + (x2 - x1) / 2;
        const cp2x = x1 + (x2 - x1) / 2;

        return `
            <path 
                d="M ${x1} ${y1} C ${cp1x} ${y1}, ${cp2x} ${y2}, ${x2} ${y2}" 
                stroke="rgba(255,255,255,0.2)" 
                stroke-width="2" 
                fill="none" 
            />
            <circle cx="${x2}" cy="${y2}" r="3" fill="rgba(255,255,255,0.2)" />
        `;
    }

    renderTaskBar(task, index) {
        const x = this.getTaskX(task.start);
        const y = index * ROW_HEIGHT + 40;
        const width = this.getTaskWidth(task.start, task.end);
        const color = task.color || 'var(--primary)';

        return `
            <g class="gantt-task-group" data-id="${task.id}" style="cursor: move">
                <rect x="${x}" y="${y}" width="${width}" height="28" fill="${color}" rx="14" opacity="0.9" filter="url(#shadow)" class="gantt-bar" />
                <rect x="${x}" y="${y}" width="${(width * task.progress) / 100}" height="28" fill="rgba(255,255,255,0.2)" rx="14" style="pointer-events: none" />
                <text x="${x + width + 15}" y="${y + 18}" fill="white" font-size="13" font-weight="600" style="pointer-events: none">${task.name}</text>
                
                <!-- Resize Handles -->
                <rect class="resize-handle start" x="${x}" y="${y}" width="15" height="28" fill="transparent" style="cursor: col-resize" />
                <rect class="resize-handle end" x="${x + width - 15}" y="${y}" width="15" height="28" fill="transparent" style="cursor: col-resize" />
                
                <!-- Connector Dot -->
                <circle class="connector-dot" cx="${x + width}" cy="${y + 14}" r="6" fill="white" stroke="${color}" stroke-width="2" style="cursor: crosshair" />
            </g>
        `;
    }

    setupEvents() {
        this.container.addEventListener('mousedown', (e) => {
            const group = e.target.closest('.gantt-task-group');
            if (!group) return;

            const id = group.dataset.id;
            const task = this.tasks.find(t => t.id === id);

            let mode = 'move';
            if (e.target.classList.contains('resize-handle')) {
                mode = e.target.classList.contains('start') ? 'resize-start' : 'resize-end';
            } else if (e.target.classList.contains('connector-dot')) {
                mode = 'dependency';
            }

            this.dragging = {
                id,
                startX: e.clientX,
                startY: e.clientY,
                originalStart: new Date(task.start),
                originalEnd: new Date(task.end),
                mode
            };
        });

        window.addEventListener('mousemove', (e) => {
            if (!this.dragging) return;

            const deltaX = e.clientX - this.dragging.startX;
            const dayDelta = Math.round(deltaX / COLUMN_WIDTH);
            const msDelta = dayDelta * 24 * 60 * 60 * 1000;

            const task = this.tasks.find(t => t.id === this.dragging.id);
            let updates = {};

            if (this.dragging.mode === 'move') {
                updates = {
                    start: new Date(this.dragging.originalStart.getTime() + msDelta),
                    end: new Date(this.dragging.originalEnd.getTime() + msDelta)
                };
            } else if (this.dragging.mode === 'resize-start') {
                const newStart = new Date(this.dragging.originalStart.getTime() + msDelta);
                if (newStart < task.end) updates.start = newStart;
            } else if (this.dragging.mode === 'resize-end') {
                const newEnd = new Date(this.dragging.originalEnd.getTime() + msDelta);
                if (newEnd > task.start) updates.end = newEnd;
            }

            if (Object.keys(updates).length > 0) {
                this.onUpdate(this.dragging.id, updates);
            }
        });

        window.addEventListener('mouseup', (e) => {
            if (this.dragging?.mode === 'dependency') {
                const target = document.elementFromPoint(e.clientX, e.clientY);
                const targetGroup = target?.closest('.gantt-task-group');
                if (targetGroup && targetGroup.dataset.id !== this.dragging.id) {
                    this.onUpdate(targetGroup.dataset.id, {
                        addDependency: this.dragging.id
                    });
                }
            }
            this.dragging = null;
        });
    }

    updateTasks(tasks) {
        this.tasks = tasks;
        this.render();
    }
}

window.GanttChart = GanttChart;
