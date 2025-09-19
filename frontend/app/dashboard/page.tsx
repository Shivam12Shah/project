'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

type Task = {
  _id: string;
  title: string;
  description: string;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  assignedUser?: { name: string; email: string } | null;
};

export default function DashboardPage() {
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const tasksPerPage = 6;

  async function loadAllTasks() {
    setLoading(true);
    try {
      // Load all tasks at once
      const { data } = await api.get('/tasks?page=1&limit=1000');
      setAllTasks(data.items);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAllTasks();
  }, []);

  const grouped = useMemo(() => ({
    low: allTasks.filter((t) => t.priority === 'low'),
    medium: allTasks.filter((t) => t.priority === 'medium'),
    high: allTasks.filter((t) => t.priority === 'high')
  }), [allTasks]);

  const paginatedTasks = useMemo(() => {
    const startIndex = (currentPage - 1) * tasksPerPage;
    const endIndex = startIndex + tasksPerPage;
    
    return {
      low: grouped.low.slice(startIndex, endIndex),
      medium: grouped.medium.slice(startIndex, endIndex),
      high: grouped.high.slice(startIndex, endIndex)
    };
  }, [grouped, currentPage, tasksPerPage]);

  const totalPages = useMemo(() => {
    const maxTasks = Math.max(grouped.low.length, grouped.medium.length, grouped.high.length);
    return Math.ceil(maxTasks / tasksPerPage);
  }, [grouped]);

  function PriorityColumn({ label, color, items, totalCount }: { label: string; color: string; items: Task[]; totalCount: number }) {
    return (
      <div className="space-y-3">
        <div className={`badge ${color}`}>{label} ({totalCount})</div>
        {items.length === 0 ? (
          <div className="text-center text-gray-500 py-4">No tasks</div>
        ) : (
          items.map((t) => (
            <div key={t._id} className={`card p-4 ${t.status === 'completed' ? 'opacity-70' : ''}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className={`font-medium ${t.status === 'completed' ? 'line-through text-gray-500' : ''}`}>{t.title}</div>
                  <div className="text-xs text-gray-500">Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '—'}</div>
                </div>
                <div className="flex gap-2">
                  <Link className="btn btn-secondary" href={`/tasks/${t._id}`}>View</Link>
                  <Link className="btn btn-secondary" href={`/tasks/${t._id}/edit`}>Edit</Link>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className={`badge ${t.status === 'completed' ? 'badge-gray' : 'badge-yellow'}`}>{t.status}</span>
                {t.assignedUser && <span className="text-xs text-gray-600">@{t.assignedUser.name}</span>}
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  return (
    <main className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Dashboard</h2>
        <div className="flex gap-2">
          <Link href="/tasks/new" className="btn btn-primary">Add Task</Link>
          <Link href="/users" className="btn btn-secondary">Users</Link>
        </div>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <PriorityColumn label="High" color="badge-red" items={paginatedTasks.high} totalCount={grouped.high.length} />
          <PriorityColumn label="Medium" color="badge-yellow" items={paginatedTasks.medium} totalCount={grouped.medium.length} />
          <PriorityColumn label="Low" color="badge-green" items={paginatedTasks.low} totalCount={grouped.low.length} />
        </div>
      )}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button 
            className="btn btn-secondary" 
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} 
            disabled={currentPage <= 1}
          >
            Prev
          </button>
          <span className="text-sm">Page {currentPage} of {totalPages}</span>
          <button 
            className="btn btn-secondary" 
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} 
            disabled={currentPage >= totalPages}
          >
            Next
          </button>
        </div>
      )}
    </main>
  );
}


