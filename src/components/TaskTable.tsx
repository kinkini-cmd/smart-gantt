import React from 'react';
import { useGanttStore } from '../store';
import { format } from 'date-fns';

interface TaskTableProps {
    scrollRef: React.RefObject<HTMLDivElement | null>;
    onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
}

const TaskTable: React.FC<TaskTableProps> = ({ scrollRef, onScroll }) => {
    const { tasks, updateTask } = useGanttStore();

    return (
        <div className="task-table-pane">
            <div className="table-header">
                <div className="table-cell" style={{ width: '200px' }}>Task Name</div>
                <div className="table-cell" style={{ width: '100px' }}>Start</div>
                <div className="table-cell" style={{ width: '100px' }}>Progress</div>
            </div>
            <div
                className="scroll-sync-container"
                ref={scrollRef}
                onScroll={onScroll}
                style={{ scrollbarWidth: 'none' }}
            >
                {tasks.map((task) => (
                    <div key={task.id} className="table-row">
                        <div className="table-cell" style={{ width: '200px' }}>
                            <input
                                className="input"
                                style={{ background: 'transparent', border: 'none', padding: '0', height: '100%', width: '100%', fontSize: '0.875rem' }}
                                value={task.name}
                                onChange={(e) => updateTask(task.id, { name: e.target.value })}
                            />
                        </div>
                        <div className="table-cell" style={{ width: '100px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {format(task.start, 'MMM d')}
                        </div>
                        <div className="table-cell" style={{ width: '100px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', minWidth: '2.5rem' }}>{task.progress}%</span>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={task.progress}
                                    onChange={(e) => updateTask(task.id, { progress: parseInt(e.target.value) })}
                                    style={{ width: '40px', cursor: 'pointer' }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
                {/* Spacer to match Gantt height padding */}
                <div style={{ height: '200px' }} />
            </div>
        </div>
    );
};

export default TaskTable;
