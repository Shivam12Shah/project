'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';

type User = { _id: string; name: string; email: string };

export default function EditTaskPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('low');
  const [assignedUser, setAssignedUser] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [taskRes, usersRes] = await Promise.all([
          api.get(`/tasks/${id}`),
          api.get('/users').catch(() => ({ data: [] }))
        ]);
        const t = taskRes.data;
        setTitle(t.title || '');
        setDescription(t.description || '');
        setPriority(t.priority || 'low');
        setAssignedUser(t.assignedUser?._id || '');
        setDueDate(t.dueDate ? new Date(t.dueDate).toISOString().slice(0, 10) : '');
        setUsers(usersRes.data || []);
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Failed to load task');
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api.put(`/tasks/${id}`, {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        priority,
        assignedUser: assignedUser || undefined
      });
      router.push(`/tasks/${id}`);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to update');
    }
  }

  if (loading) {
    return <main className="container mx-auto p-6">Loading...</main>;
  }

  return (
    <main className="container mx-auto p-6">
      <div className="mb-4">
        <button onClick={() => router.back()} className="btn btn-secondary">← Back</button>
        <a href="/dashboard" className="btn btn-secondary ml-2">← All Tasks</a>
      </div>
      <div className="max-w-2xl mx-auto card p-6">
        <h2 className="text-xl font-semibold mb-4">Edit Task</h2>
        {error && <div className="badge badge-red mb-4">{error}</div>}
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm mb-1">Title</label>
            <input className="w-full border rounded-md px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm mb-1">Description</label>
            <textarea className="w-full border rounded-md px-3 py-2" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm mb-1">Due Date</label>
            <input className="w-full border rounded-md px-3 py-2" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm mb-1">Priority</label>
            <select className="w-full border rounded-md px-3 py-2" value={priority} onChange={(e) => setPriority(e.target.value as any)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm mb-1">Assign To</label>
            <select className="w-full border rounded-md px-3 py-2" value={assignedUser} onChange={(e) => setAssignedUser(e.target.value)}>
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button className="btn btn-primary" type="submit">Save Changes</button>
          </div>
        </form>
      </div>
    </main>
  );
}


