import React, { useRef } from 'react';
import Header from './components/Header';
import GanttChart from './components/GanttChart';
import TaskModal from './components/TaskModal';
import TaskTable from './components/TaskTable';

const App: React.FC = () => {
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const ganttScrollRef = useRef<HTMLDivElement>(null);
  const isSyncingTable = useRef(false);
  const isSyncingGantt = useRef(false);

  const handleTableScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (isSyncingGantt.current) return;
    isSyncingTable.current = true;
    if (ganttScrollRef.current) {
      ganttScrollRef.current.scrollTop = e.currentTarget.scrollTop;
    }
    setTimeout(() => { isSyncingTable.current = false; }, 50);
  };

  const handleGanttScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (isSyncingTable.current) return;
    isSyncingGantt.current = true;
    if (tableScrollRef.current) {
      tableScrollRef.current.scrollTop = e.currentTarget.scrollTop;
    }
    setTimeout(() => { isSyncingGantt.current = false; }, 50);
  };

  return (
    <div className="layout">
      <Header />
      {/* Sidebar is removed from the main layout in the new structure */}
      <div className="main-content-split">
        <TaskTable
          scrollRef={tableScrollRef}
          onScroll={handleTableScroll}
        />
        <GanttChart
          scrollRef={ganttScrollRef}
          onScroll={handleGanttScroll}
        />
      </div>
      <TaskModal />
    </div>
  );
};

export default App;
