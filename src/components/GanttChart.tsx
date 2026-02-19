import React, { useState } from 'react';
import { useGanttStore } from '../store';
import type { Task } from '../store';
import { format, differenceInDays, eachDayOfInterval, addDays, startOfDay } from 'date-fns';


interface GanttChartProps {
    scrollRef: React.RefObject<HTMLDivElement | null>;
    onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
}

const GanttChart: React.FC<GanttChartProps> = ({ scrollRef, onScroll }) => {
    const { tasks, updateTask, zoom } = useGanttStore();

    const COLUMN_WIDTH = zoom === 'day' ? 40 : zoom === 'week' ? 120 : 300;
    const ROW_HEIGHT = 48;
    const HEADER_HEIGHT = 60;

    const [projectStart] = useState(startOfDay(addDays(new Date(), -5)));
    const [projectEnd] = useState(startOfDay(addDays(new Date(), 60)));

    const days = eachDayOfInterval({ start: projectStart, end: projectEnd });
    const totalWidth = days.length * COLUMN_WIDTH;

    const getTaskX = (start: Date) => {
        const diff = differenceInDays(start, projectStart);
        return diff * COLUMN_WIDTH;
    };

    const getTaskWidth = (start: Date, end: Date) => {
        const diff = differenceInDays(end, start);
        return Math.max(diff, 1) * COLUMN_WIDTH;
    };

    const [dragging, setDragging] = useState<{
        id: string,
        startX: number,
        startY?: number,
        originalStart: Date,
        originalEnd: Date,
        mode: 'move' | 'resize-start' | 'resize-end' | 'dependency',
        currentMousePos?: { x: number, y: number }
    } | null>(null);

    const handleMouseDown = (e: React.MouseEvent, task: Task, mode: 'move' | 'resize-start' | 'resize-end' | 'dependency') => {
        e.stopPropagation();
        setDragging({
            id: task.id,
            startX: e.clientX,
            startY: e.clientY,
            originalStart: task.start,
            originalEnd: task.end,
            mode,
            currentMousePos: { x: e.clientX, y: e.clientY }
        });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!dragging) return;

        const deltaX = e.clientX - dragging.startX;
        const days = Math.round(deltaX / COLUMN_WIDTH);

        const task = tasks.find(t => t.id === dragging.id);
        if (!task) return;

        if (dragging.mode === 'dependency') {
            setDragging(prev => prev ? { ...prev, currentMousePos: { x: e.clientX, y: e.clientY } } : null);
            return;
        }

        if (dragging.mode === 'move') {
            const newStart = addDays(dragging.originalStart, days);
            const duration = differenceInDays(dragging.originalEnd, dragging.originalStart);
            const newEnd = addDays(newStart, duration);
            updateTask(task.id, { start: newStart, end: newEnd });
        } else if (dragging.mode === 'resize-start') {
            const newStart = addDays(dragging.originalStart, days);
            if (newStart < task.end) {
                updateTask(task.id, { start: newStart });
            }
        } else if (dragging.mode === 'resize-end') {
            const newEnd = addDays(dragging.originalEnd, days);
            if (newEnd > task.start) {
                updateTask(task.id, { end: newEnd });
            }
        }
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        if (dragging?.mode === 'dependency') {
            // Check if hovered over another task
            const target = e.target as SVGGraphicsElement;
            const targetTaskG = target.closest('g[data-task-id]');
            if (targetTaskG) {
                const targetId = targetTaskG.getAttribute('data-task-id');
                if (targetId && targetId !== dragging.id) {
                    const targetTask = tasks.find(t => t.id === targetId);
                    if (targetTask && !targetTask.dependencies.includes(dragging.id)) {
                        updateTask(targetId, { dependencies: [...targetTask.dependencies, dragging.id] });
                    }
                }
            }
        }
        setDragging(null);
    };

    const renderDependency = (fromId: string, toId: string) => {
        const fromTask = tasks.find(t => t.id === fromId);
        const toTask = tasks.find(t => t.id === toId);
        if (!fromTask || !toTask) return null;

        const fromIndex = tasks.indexOf(fromTask);
        const toIndex = tasks.indexOf(toTask);

        const startX = getTaskX(fromTask.end);
        const startY = fromIndex * ROW_HEIGHT + ROW_HEIGHT / 2 + 10;
        const endX = getTaskX(toTask.start);
        const endY = toIndex * ROW_HEIGHT + ROW_HEIGHT / 2 + 10;

        const cp1x = startX + 20;
        const cp1y = startY;
        const cp2x = endX - 20;
        const cp2y = endY;

        return (
            <path
                key={`${fromId}-${toId}`}
                d={`M ${startX} ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`}
                stroke="rgba(255,255,255,0.2)"
                fill="none"
                strokeWidth="2"
            />
        );
    };

    return (
        <div
            className="gantt-timeline-pane"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
        >
            <div
                style={{
                    height: HEADER_HEIGHT,
                    borderBottom: '1px solid var(--glass-border)',
                    overflow: 'hidden',
                    background: 'rgba(0,0,0,0.2)'
                }}
            >
                <div style={{ display: 'flex', width: totalWidth }}>
                    {days.map((day) => (
                        <div
                            key={day.toISOString()}
                            className="timeline-header-cell"
                            style={{
                                width: COLUMN_WIDTH,
                                flexShrink: 0,
                                borderRight: '1px solid rgba(255,255,255,0.05)',
                                height: HEADER_HEIGHT,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.7rem',
                                color: 'var(--text-muted)',
                                gap: '2px'
                            }}
                        >
                            <span style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.85rem', fontFamily: 'Outfit' }}>{format(day, 'd')}</span>
                            <span style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, fontSize: '0.6rem' }}>{format(day, 'MMM')}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div
                ref={scrollRef}
                onScroll={onScroll}
                className="scroll-sync-container"
                style={{
                    flex: 1,
                    overflow: 'auto',
                    position: 'relative',
                    background: 'var(--bg-mesh)',
                    backgroundSize: 'cover'
                }}
            >
                <div style={{ width: totalWidth, height: tasks.length * ROW_HEIGHT + 200, position: 'relative' }}>
                    {/* Today Marker */}
                    {new Date() >= projectStart && new Date() <= projectEnd && (
                        <div
                            style={{
                                position: 'absolute',
                                top: 0,
                                bottom: 0,
                                left: getTaskX(new Date()),
                                width: '2px',
                                background: 'var(--secondary)',
                                zIndex: 10,
                                pointerEvents: 'none'
                            }}
                        >
                            <div style={{
                                position: 'sticky',
                                top: '10px',
                                background: 'var(--secondary)',
                                color: 'white',
                                fontSize: '0.6rem',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                fontWeight: 800,
                                marginLeft: '-24px',
                                width: 'fit-content'
                            }}>
                                TODAY
                            </div>
                        </div>
                    )}

                    <div style={{ position: 'absolute', top: 0, bottom: 0, display: 'flex', pointerEvents: 'none' }}>
                        {days.map((day) => (
                            <div
                                key={day.toISOString()}
                                style={{
                                    width: COLUMN_WIDTH,
                                    height: '100%',
                                    borderRight: '1px solid rgba(255, 255, 255, 0.03)'
                                }}
                            />
                        ))}
                    </div>

                    <svg
                        width={totalWidth}
                        height={tasks.length * ROW_HEIGHT + 200}
                        style={{ position: 'absolute', top: 0, left: 0 }}
                    >
                        <defs>
                            <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                                <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
                                <feOffset dx="0" dy="4" result="offsetblur" />
                                <feFlood floodColor="rgba(0,0,0,0.4)" />
                                <feComposite in2="offsetblur" operator="in" />
                                <feMerge>
                                    <feMergeNode />
                                    <feMergeNode in="SourceGraphic" />
                                </feMerge>
                            </filter>
                        </defs>

                        {tasks.flatMap(task =>
                            task.dependencies.map((depId: string) => renderDependency(depId, task.id))
                        )}

                        {dragging?.mode === 'dependency' && dragging.currentMousePos && scrollRef.current && (
                            <line
                                x1={getTaskX(dragging.originalEnd)}
                                y1={tasks.findIndex(t => t.id === dragging.id) * ROW_HEIGHT + 40 + 14}
                                x2={dragging.currentMousePos.x - scrollRef.current.getBoundingClientRect().left + scrollRef.current.scrollLeft}
                                y2={dragging.currentMousePos.y - scrollRef.current.getBoundingClientRect().top + scrollRef.current.scrollTop}
                                stroke="var(--primary)"
                                strokeWidth="2"
                                strokeDasharray="4"
                            />
                        )}

                        {tasks.map((task, index) => {
                            const x = getTaskX(task.start);
                            const width = getTaskWidth(task.start, task.end);
                            const y = index * ROW_HEIGHT + 40;
                            const taskColor = task.color || 'var(--primary)';

                            return (
                                <g
                                    key={task.id}
                                    data-task-id={task.id}
                                    onMouseDown={(e) => handleMouseDown(e, task, 'move')}
                                    style={{ cursor: 'move' }}
                                >
                                    <title>{`${task.name}\n${format(task.start, 'MMM d')} - ${format(task.end, 'MMM d')}\n${task.progress}%`}</title>
                                    <rect
                                        x={x}
                                        y={y}
                                        width={width}
                                        height={28}
                                        fill={taskColor}
                                        rx={14}
                                        opacity={0.9}
                                        filter="url(#shadow)"
                                        className="gantt-bar"
                                    />

                                    <rect
                                        x={x}
                                        y={y}
                                        width={(width * task.progress) / 100}
                                        height={28}
                                        fill="rgba(255,255,255,0.2)"
                                        rx={14}
                                        style={{ pointerEvents: 'none' }}
                                    />

                                    {/* Resize Handles */}
                                    <rect
                                        x={x} y={y} width={15} height={28}
                                        fill="transparent"
                                        style={{ cursor: 'col-resize' }}
                                        onMouseDown={(e) => handleMouseDown(e, task, 'resize-start')}
                                    />
                                    <rect
                                        x={x + width - 15} y={y} width={15} height={28}
                                        fill="transparent"
                                        style={{ cursor: 'col-resize' }}
                                        onMouseDown={(e) => handleMouseDown(e, task, 'resize-end')}
                                    />

                                    {/* Connector Dot */}
                                    <circle
                                        cx={x + width} cy={y + 14} r={6}
                                        fill="white"
                                        stroke="var(--primary)"
                                        strokeWidth="2"
                                        style={{ cursor: 'crosshair' }}
                                        onMouseDown={(e) => handleMouseDown(e, task, 'dependency')}
                                    />

                                    <text
                                        x={x + width + 15}
                                        y={y + 18}
                                        fill="var(--text-main)"
                                        fontSize="13"
                                        fontWeight="600"
                                        style={{ pointerEvents: 'none', fontFamily: 'Outfit', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
                                    >
                                        {task.name}
                                    </text>
                                </g>
                            );
                        })}
                    </svg>
                </div>
            </div>
        </div>
    );
};

export default GanttChart;
