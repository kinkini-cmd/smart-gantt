import React from 'react';
import { Settings, Plus, Download, Calendar } from 'lucide-react';
import { useGanttStore } from '../store';

const Header: React.FC = () => {
    const { setModalOpen, zoom, setZoom } = useGanttStore();

    const handleExportCSV = () => {
        const { tasks } = useGanttStore.getState();
        const csv = [
            ['ID', 'Name', 'Start', 'End', 'Progress', 'Dependencies'],
            ...tasks.map(t => [
                t.id,
                t.name,
                t.start.toISOString(),
                t.end.toISOString(),
                t.progress,
                t.dependencies.join(';')
            ])
        ].map(e => e.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', 'project.csv');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <header className="header glass-panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                        padding: '0.6rem',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
                    }}>
                        <Calendar size={24} color="white" />
                    </div>
                    <h1 className="brand" style={{ margin: 0 }}>SmartGantt</h1>
                </div>

                <div className="glass-panel" style={{ display: 'flex', padding: '0.25rem', borderRadius: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    {(['day', 'week', 'month'] as const).map((z) => (
                        <button
                            key={z}
                            onClick={() => setZoom(z)}
                            style={{
                                padding: '0.5rem 1.25rem',
                                borderRadius: '10px',
                                border: 'none',
                                background: zoom === z ? 'var(--primary)' : 'transparent',
                                color: zoom === z ? 'white' : 'var(--text-muted)',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                transition: 'var(--transition)',
                                textTransform: 'capitalize',
                                fontFamily: 'Outfit'
                            }}
                        >
                            {z}
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn btn-secondary" onClick={handleExportCSV}>
                    <Download size={18} />
                    Export
                </button>
                <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
                    <Plus size={18} />
                    New Task
                </button>
                <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: 'var(--glass-bg)',
                    border: '1px solid var(--glass-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'var(--transition)'
                }} className="hover-fade">
                    <Settings size={20} />
                </div>
            </div>
        </header>
    );
};

export default Header;
