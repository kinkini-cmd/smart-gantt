import React from 'react';
import { useGanttStore } from '../store';
import { Upload, Trash2 } from 'lucide-react';

const Sidebar: React.FC = () => {
    const { tasks, deleteTask, setSelectedTask, selectedTaskId } = useGanttStore();

    return (
        <aside className="sidebar glass-panel">
            <div>
                <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Task Management
                </h3>
                <div className="input-group" style={{ marginBottom: '1rem' }}>
                    <div style={{
                        background: 'var(--glass-bg)',
                        padding: '1.5rem',
                        borderRadius: '12px',
                        border: '1px dashed var(--glass-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.5rem',
                        cursor: 'pointer'
                    }}>
                        <Upload size={24} color="var(--primary)" />
                        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Upload CSV/JSON</span>
                    </div>
                </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
                <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Project Tasks
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {tasks.map((task) => (
                        <div
                            key={task.id}
                            onClick={() => setSelectedTask(task.id)}
                            className="glass-panel task-card"
                            style={{
                                padding: '1.25rem',
                                cursor: 'pointer',
                                borderColor: selectedTaskId === task.id ? 'var(--primary)' : 'var(--glass-border)',
                                background: selectedTaskId === task.id ? 'rgba(139, 92, 246, 0.08)' : 'var(--glass-bg)',
                                boxShadow: selectedTaskId === task.id ? '0 4px 20px rgba(139, 92, 246, 0.15)' : 'none'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                <span style={{ fontWeight: 700, fontSize: '0.95rem', letterSpacing: '-0.01em' }}>{task.name}</span>
                                <Trash2
                                    size={16}
                                    color="var(--text-muted)"
                                    onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                                    style={{ cursor: 'pointer', opacity: 0.6 }}
                                    className="hover-fade"
                                />
                            </div>
                            <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden', marginBottom: '0.5rem' }}>
                                <div style={{
                                    height: '100%',
                                    width: `${task.progress}%`,
                                    background: task.color || 'var(--primary)',
                                    boxShadow: `0 0 10px ${task.color || 'var(--primary)'}44`
                                }}></div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                                <span>{task.progress}% complete</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ marginTop: 'auto', padding: '1rem', background: 'var(--glass-bg)', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Project Healthy</span>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
