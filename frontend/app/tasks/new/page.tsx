'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

type User = { _id: string; name: string; email: string };

export default function NewTaskPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('low');
  const [assignedUser, setAssignedUser] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadUsers() {
      try {
        const { data } = await api.get('/users');
        setUsers(data);
      } catch {}
    }
    loadUsers();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tasks', { title, description, dueDate: dueDate ? new Date(dueDate) : undefined, priority, assignedUser: assignedUser || undefined });
      router.push('/dashboard');
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to create');
    }
  }

  return (
    <main className="container mx-auto p-6">
      <div className="max-w-2xl mx-auto card p-6">
        <h2 className="text-xl font-semibold mb-4">Add Task</h2>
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
            <button className="btn btn-primary" type="submit">Create</button>
          </div>
        </form>
      </div>
    </main>
  );
}


