import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { axiosClient } from '../../api/axiosClient';
import { Patient } from '../../types';
import { UserCheck, Search, Phone, Mail } from 'lucide-react';

export const AdminPatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPatients();
  }, [search]);

  const fetchPatients = async () => {
    try {
      let query = '/patients?limit=50';
      if (search) query += `&search=${encodeURIComponent(search)}`;
      const res = await axiosClient.get(query);
      setPatients(res.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">Demographics & Medical History</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Patient Profiles</h1>
          </div>
        </div>

        <div className="mb-6 max-w-xs">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search patient ID, name, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs"
            />
          </div>
        </div>

        <Card hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Patient ID</th>
                  <th className="p-3">Full Name</th>
                  <th className="p-3">Phone & Email</th>
                  <th className="p-3">Blood Group</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {patients.map((p) => (
                  <tr key={p._id}>
                    <td className="p-3 font-mono font-bold text-cyan-400">{p.patientId}</td>
                    <td className="p-3 font-bold text-slate-200">{p.firstName} {p.lastName}</td>
                    <td className="p-3 text-slate-400">
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-emerald-400" /> {p.phone}</span>
                      <span className="flex items-center gap-1 text-[11px]"><Mail className="w-3 h-3 text-indigo-400" /> {p.email}</span>
                    </td>
                    <td className="p-3">
                      <Badge variant="purple">{p.bloodGroup || 'A+'}</Badge>
                    </td>
                    <td className="p-3">
                      <Badge variant={p.status === 'ACTIVE' ? 'success' : 'gray'}>{p.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
};
