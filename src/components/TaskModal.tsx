import React, { useState } from 'react';
import { useGanttStore } from '../store';
import type { Task } from '../store';
import { X } from 'lucide-react';
import { addDays, startOfToday } from 'date-fns';

const TaskModal: React.FC = () => {
    const { isModalOpen, setModalOpen, addTask } = useGanttStore();
    const [name, setName] = useState('');
    const [start, setStart] = useState(startOfToday().toISOString().split('T')[0]);
    const [duration, setDuration] = useState('5');
    const [color, setColor] = useState('#6366f1');

    if (!isModalOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newTask: Task = {
            id: Math.random().toString(36).substr(2, 9),
            name,
            start: new Date(start),
            end: addDays(new Date(start), parseInt(duration)),
            progress: 0,
            dependencies: [],
            color
        };
        addTask(newTask);
        setName('');
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
        }}>
            <div className="glass-panel modal-content" style={{
                width: '440px',
                padding: '2.5rem',
                position: 'relative',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.15)'
            }}>
                <button
                    onClick={() => setModalOpen(false)}
                    style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                >
                    <X size={24} />
                </button>

                <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Outfit' }}>Create New Task</h2>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div className="input-group">
                        <label>Task Name</label>
                        <input
                            className="input"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter task name..."
                        />
                    </div>

                    <div className="input-group">
                        <label>Start Date</label>
                        <input
                            type="date"
                            className="input"
                            required
                            value={start}
                            onChange={(e) => setStart(e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <label>Duration (days)</label>
                        <input
                            type="number"
                            className="input"
                            required
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <label>Color</label>
                        <input
                            type="color"
                            className="input"
                            style={{ height: '40px', padding: '2px' }}
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem', width: '100%', justifyContent: 'center' }}>
                        Create Task
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TaskModal;
