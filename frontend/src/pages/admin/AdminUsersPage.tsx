import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { axiosClient } from '../../api/axiosClient';
import { User, Role } from '../../types';
import { Users, Shield, UserPlus, Search, CheckCircle2, Lock } from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: 'Password123!',
    role: 'PHARMACIST' as Role
  });

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter]);

  const fetchUsers = async () => {
    try {
      let query = '/users?limit=50';
      if (search) query += `&search=${encodeURIComponent(search)}`;
      if (roleFilter) query += `&role=${roleFilter}`;
      const res = await axiosClient.get(query);
      setUsers(res.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axiosClient.post('/users', newUser);
      setIsAddModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error creating user');
    }
  };

  const handleRoleChange = async (userId: string, role: Role) => {
    try {
      await axiosClient.patch(`/users/${userId}/role`, { role });
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error changing role');
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    const status = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await axiosClient.patch(`/users/${userId}/status`, { status });
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error updating status');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">Access Control & RBAC</span>
            <h1 className="text-3xl font-extrabold text-slate-100">User Management</h1>
          </div>
          <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
            <UserPlus className="w-4 h-4 mr-2" /> Add Platform Staff / User
          </Button>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search user name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900 border border-slate-700"
          >
            <option value="">All Roles</option>
            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            <option value="ADMIN">ADMIN</option>
            <option value="PHARMACIST">PHARMACIST</option>
            <option value="PATHOLOGIST">PATHOLOGIST</option>
            <option value="STAFF">STAFF</option>
            <option value="PATIENT">PATIENT</option>
          </select>
        </div>

        {/* Users Table */}
        <Card hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">User Name</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Permitted Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map((u: any) => (
                  <tr key={u._id}>
                    <td className="p-3 font-bold text-slate-200">
                      {u.firstName} {u.lastName}
                    </td>
                    <td className="p-3 text-slate-400">{u.email}</td>
                    <td className="p-3">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value as Role)}
                        className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs text-cyan-400 font-bold"
                      >
                        <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="PHARMACIST">PHARMACIST</option>
                        <option value="PATHOLOGIST">PATHOLOGIST</option>
                        <option value="STAFF">STAFF</option>
                        <option value="PATIENT">PATIENT</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <Badge variant={u.status === 'ACTIVE' ? 'success' : 'danger'}>{u.status}</Badge>
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        variant={u.status === 'ACTIVE' ? 'danger' : 'secondary'}
                        size="sm"
                        onClick={() => handleToggleStatus(u._id, u.status)}
                      >
                        {u.status === 'ACTIVE' ? 'Deactivate' : 'Reactivate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Add User Modal */}
        <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Create New Platform User / Staff">
          <form onSubmit={handleCreateUser} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">First Name</label>
                <input
                  type="text"
                  value={newUser.firstName}
                  onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Last Name</label>
                <input
                  type="text"
                  value={newUser.lastName}
                  onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Initial Password</label>
              <input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Assigned Role</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value as Role })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
              >
                <option value="ADMIN">ADMIN</option>
                <option value="PHARMACIST">PHARMACIST</option>
                <option value="PATHOLOGIST">PATHOLOGIST</option>
                <option value="STAFF">STAFF</option>
                <option value="PATIENT">PATIENT</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Create User
              </Button>
            </div>
          </form>
        </Modal>
      </main>
    </div>
  );
};
