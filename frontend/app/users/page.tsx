'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

type User = { _id: string; name: string; email: string; role: 'user' | 'admin' };

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');

  async function load() {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load users');
    }
  }

  useEffect(() => { load(); }, []);

  async function addUser(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/users', { name, email, password, role });
      setName(''); setEmail(''); setPassword(''); setRole('user');
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to add user');
    }
  }

  async function remove(id: string) {
    await api.delete(`/users/${id}`);
    await load();
  }

  return (
    <main className="container mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-4">Users</h2>
      {error && <div className="badge badge-red mb-4">{error}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="font-medium mb-2">Add User</div>
          <form onSubmit={addUser} className="space-y-3">
            <input className="w-full border rounded-md px-3 py-2" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input className="w-full border rounded-md px-3 py-2" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input className="w-full border rounded-md px-3 py-2" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <select className="w-full border rounded-md px-3 py-2" value={role} onChange={(e) => setRole(e.target.value as any)}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <button className="btn btn-primary" type="submit">Create</button>
          </form>
        </div>
        <div className="card p-6">
          <div className="font-medium mb-2">All Users</div>
          <ul className="divide-y">
            {users.map((u) => (
              <li key={u._id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{u.name}</div>
                  <div className="text-xs text-gray-500">{u.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${u.role === 'admin' ? 'badge-yellow' : 'badge-gray'}`}>{u.role}</span>
                  <button className="btn btn-secondary" onClick={() => remove(u._id)}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}


