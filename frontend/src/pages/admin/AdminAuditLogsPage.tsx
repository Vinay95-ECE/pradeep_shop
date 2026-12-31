import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { axiosClient } from '../../api/axiosClient';
import { ShieldAlert, Search } from 'lucide-react';

export const AdminAuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axiosClient.get('/audit?limit=50');
      setLogs(res.data.data || []);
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
            <span className="text-xs font-bold text-rose-400 uppercase tracking-widest block">Security Compliance</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Immutable System Audit Logs</h1>
          </div>
        </div>

        <Card hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Audit Action</th>
                  <th className="p-3">Entity Type</th>
                  <th className="p-3">User Account</th>
                  <th className="p-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td className="p-3 text-slate-400 font-mono">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <Badge variant={log.action.includes('FAILED') || log.action.includes('REUSE') ? 'danger' : 'info'}>
                        {log.action}
                      </Badge>
                    </td>
                    <td className="p-3 text-slate-300 font-semibold">{log.entity}</td>
                    <td className="p-3 text-slate-300">{log.userId?.email || 'System'}</td>
                    <td className="p-3 text-slate-500 font-mono">{log.ipAddress || '127.0.0.1'}</td>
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
