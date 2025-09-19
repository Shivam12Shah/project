'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function TaskDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [task, setTask] = useState<any>(null);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    async function load() {
      const { data } = await api.get(`/tasks/${id}`);
      setTask(data);
    }
    if (id) load();
  }, [id]);

  async function markCompleted() {
    await api.patch(`/tasks/${id}/status`, { status: 'completed' });
    const { data } = await api.get(`/tasks/${id}`);
    setTask(data);
  }

  async function deleteTask() {
    await api.delete(`/tasks/${id}`);
    router.push('/dashboard');
  }

  if (!task) return <main className="container mx-auto p-6">Loading...</main>;

  return (
    <main className="container mx-auto p-6">
      <div className="mb-4">
        <button onClick={() => router.back()} className="btn btn-secondary">← Back</button>
        <a href="/dashboard" className="btn btn-secondary ml-2">← All Tasks</a>
      </div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">{task.title}</h2>
        <div className="flex gap-2">
          {task.status !== 'completed' && (
            <button className="btn btn-primary" onClick={markCompleted}>Mark Completed</button>
          )}
          <button className="btn btn-secondary" onClick={() => setConfirm(true)}>Delete</button>
        </div>
      </div>
      <div className="card p-6">
        <div className="text-gray-700 mb-2">{task.description || 'No description'}</div>
        <div className="text-sm text-gray-500">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}</div>
        <div className="mt-2 flex gap-2">
          <span className={`badge ${task.priority === 'high' ? 'badge-red' : task.priority === 'medium' ? 'badge-yellow' : 'badge-green'}`}>{task.priority}</span>
          <span className={`badge ${task.status === 'completed' ? 'badge-gray' : 'badge-yellow'}`}>{task.status}</span>
        </div>
      </div>

      {confirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="card p-6 max-w-sm w-full">
            <div className="font-medium mb-2">Delete Task?</div>
            <p className="text-sm text-gray-600 mb-4">This action cannot be undone.</p>
            <div className="flex gap-2 justify-end">
              <button className="btn btn-secondary" onClick={() => setConfirm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={deleteTask}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}


