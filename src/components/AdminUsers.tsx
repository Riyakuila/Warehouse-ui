import { useEffect, useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import { api } from '../api';
import type { Role, User } from '../types';

interface Props {
  currentUser: User;
}

export function AdminUsers({ currentUser }: Props) {
  const [users, setUsers] = useState<User[]>([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('TECHNICIAN');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function refreshUsers() {
    const res = await api.getUsers();
    setUsers(res.users);
  }

  useEffect(() => {
    let ignore = false;
    api
      .getUsers()
      .then((res) => {
        if (!ignore) setUsers(res.users);
      })
      .catch((err) => {
        if (!ignore) {
          setMessage({
            type: 'error',
            text: err instanceof Error ? err.message : 'Failed to load users',
          });
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    try {
      await api.createUser({ username: username.trim(), password, role });
      setUsername('');
      setPassword('');
      setMessage({ type: 'success', text: 'User created successfully.' });
      await refreshUsers();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to create user',
      });
    }
  }

  async function handleRoleChange(userId: number, newRole: Role) {
    setMessage(null);
    try {
      await api.updateUser(userId, { role: newRole });
      setMessage({ type: 'success', text: 'Role updated.' });
      await refreshUsers();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update role',
      });
    }
  }

  async function handleResetPassword(userId: number, targetUsername: string) {
    const newPassword = window.prompt(`Enter new password (min 6 chars) for ${targetUsername}:`);
    if (!newPassword) return;
    setMessage(null);
    try {
      await api.updateUser(userId, { password: newPassword });
      setMessage({ type: 'success', text: `Password reset for ${targetUsername}.` });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to reset password',
      });
    }
  }

  async function handleDelete(userId: number) {
    setMessage(null);
    try {
      await api.deleteUser(userId);
      setMessage({ type: 'success', text: 'User removed.' });
      await refreshUsers();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to remove user',
      });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">User Administration</h2>
        <p className="text-sm text-slate-400">Create accounts, assign roles, reset passwords, or remove access.</p>
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg text-sm border ${
            message.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-red-500/15 border-red-500/40 text-red-300'
          }`}
        >
          {message.text}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs text-slate-400 mb-1">Username</label>
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="new_user"
            className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 6 chars"
            className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm"
          >
            <option value="TECHNICIAN">Technician</option>
            <option value="AUDITOR">Auditor</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm"
        >
          <UserPlus className="w-4 h-4" />
          Add User
        </button>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2 pr-4">Username</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {users.map((u) => {
              const isSelf = u.id === currentUser.id;
              return (
                <tr key={u.id}>
                  <td className="py-3 pr-4 font-medium">
                    {u.username} {isSelf && <span className="text-xs text-amber-400">(you)</span>}
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      disabled={isSelf}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                      className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-xs disabled:opacity-50"
                    >
                      <option value="TECHNICIAN">Technician</option>
                      <option value="AUDITOR">Auditor</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                  <td className="py-3 pr-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleResetPassword(u.id, u.username)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs"
                    >
                      Reset Password
                    </button>
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => handleDelete(u.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-600/20 hover:bg-red-600/40 text-red-300 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}