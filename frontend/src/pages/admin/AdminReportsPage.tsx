import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { axiosClient } from '../../api/axiosClient';
import { PathologyReport } from '../../types';
import { ShieldCheck, Send, RotateCw, FileText, CheckCircle2, Download, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

export const AdminReportsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isPathologist = ['PATHOLOGIST', 'SUPER_ADMIN'].includes(user?.role || '');

  const [bookings, setBookings] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isResultEntryOpen, setIsResultEntryOpen] = useState(false);

  const [parameters, setParameters] = useState([
    { name: 'Hemoglobin', value: '14.2', unit: 'g/dL', referenceRange: '13.0 - 17.0', isAbnormal: false },
    { name: 'Total Leucocyte Count (TLC)', value: '7500', unit: '/cumm', referenceRange: '4000 - 11000', isAbnormal: false },
    { name: 'Platelet Count', value: '250000', unit: '/cumm', referenceRange: '150000 - 450000', isAbnormal: false }
  ]);
  const [remarks, setRemarks] = useState('All parameters within normal physiological limits.');

  const [deliveryLogs, setDeliveryLogs] = useState<any[]>([]);
  const [isLogsOpen, setIsLogsOpen] = useState(false);

  useEffect(() => {
    fetchBookingsAndReports();
  }, []);

  const fetchBookingsAndReports = async () => {
    try {
      const [bRes, rRes] = await Promise.all([
        axiosClient.get('/pathology/bookings/patient'),
        axiosClient.get('/reports/patient')
      ]);
      setBookings(bRes.data.data || []);
      setReports(rRes.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const handleOpenResultEntry = (booking: any) => {
    setSelectedBooking(booking);
    setIsResultEntryOpen(true);
  };

  const handleEnterResultsAndVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;

    try {
      // 1. Enter results
      const res = await axiosClient.post('/reports/results', {
        bookingId: selectedBooking._id,
        testId: selectedBooking.tests?.[0]?._id || selectedBooking.tests?.[0],
        patientId: selectedBooking.patientId?._id || selectedBooking.patientId,
        parameters,
        remarks
      });

      const report = res.data.data;

      // 2. Pathologist Verification & PDF Release to Private S3
      await axiosClient.post(`/reports/${report._id}/verify-release`);

      alert('🎉 Pathology Report VERIFIED, PDF created, uploaded to private S3, and RELEASED!');
      setIsResultEntryOpen(false);
      fetchBookingsAndReports();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error releasing report');
    }
  };

  const handleSendReport = async (reportId: string) => {
    try {
      await axiosClient.post(`/reports/${reportId}/send`, { channel: 'IN_APP' });
      alert('Report notification dispatched to patient!');
      fetchBookingsAndReports();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error sending report');
    }
  };

  const handleViewDeliveryLogs = async (reportId: string) => {
    try {
      const res = await axiosClient.get(`/reports/${reportId}/delivery-logs`);
      setDeliveryLogs(res.data.data || []);
      setIsLogsOpen(true);
    } catch (err) {
      // ignore
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block">NABL Verification Workflow</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Pathology Report Management</h1>
          </div>
        </div>

        {/* Worklist / Pending Verification */}
        <h3 className="text-lg font-bold text-slate-200 mb-4">Pending Result Entry & Verification Worklist</h3>
        <Card hoverEffect={false} className="mb-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Booking ID</th>
                  <th className="p-3">Patient Name</th>
                  <th className="p-3">Test Package</th>
                  <th className="p-3">Sample Status</th>
                  <th className="p-3 text-right">Pathologist Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="p-3 font-bold text-slate-200">{b.bookingId}</td>
                    <td className="p-3 text-slate-300 font-semibold">
                      {b.patientId?.firstName ? `${b.patientId.firstName} ${b.patientId.lastName}` : 'Patient Record'}
                    </td>
                    <td className="p-3 text-cyan-400 font-semibold">{b.tests?.[0]?.testName || 'Blood Test'}</td>
                    <td className="p-3">
                      <Badge variant="purple">{b.status}</Badge>
                    </td>
                    <td className="p-3 text-right">
                      {isPathologist ? (
                        <Button variant="secondary" size="sm" onClick={() => handleOpenResultEntry(b)}>
                          <FileText className="w-3.5 h-3.5 mr-1" /> Enter Parameters & Verify
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-500 italic">Pathologist Only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Released Reports Section */}
        <h3 className="text-lg font-bold text-slate-200 mb-4">Released & Authenticated Reports (Private S3)</h3>
        <Card hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Report ID</th>
                  <th className="p-3">Test Name</th>
                  <th className="p-3">Verification State</th>
                  <th className="p-3">S3 Storage Link</th>
                  <th className="p-3 text-right">Send / Resend to Patient</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {reports.map((rep) => (
                  <tr key={rep._id}>
                    <td className="p-3 font-bold text-slate-200">{rep.reportId}</td>
                    <td className="p-3 text-slate-300 font-semibold">{rep.testId?.testName}</td>
                    <td className="p-3">
                      <Badge variant="success">
                        <ShieldCheck className="w-3 h-3 mr-1" /> VERIFIED & RELEASED
                      </Badge>
                    </td>
                    <td className="p-3">
                      {rep.signedUrl ? (
                        <a href={rep.signedUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline flex items-center gap-1 font-semibold">
                          <Download className="w-3.5 h-3.5" /> Pre-signed PDF Link
                        </a>
                      ) : (
                        <span className="text-slate-500">S3 Key Stored</span>
                      )}
                    </td>
                    <td className="p-3 text-right flex justify-end gap-2">
                      <Button variant="primary" size="sm" onClick={() => handleSendReport(rep._id)}>
                        <Send className="w-3.5 h-3.5 mr-1" /> Send to Patient
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleViewDeliveryLogs(rep._id)}>
                        <RotateCw className="w-3.5 h-3.5 mr-1" /> Audit Logs
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Enter Results & Verification Modal */}
        <Modal isOpen={isResultEntryOpen} onClose={() => setIsResultEntryOpen(false)} title="Pathologist Result Entry & NABL Verification" maxWidth="4xl">
          <form onSubmit={handleEnterResultsAndVerify} className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/60 flex justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-100">{selectedBooking?.tests?.[0]?.testName}</h4>
                <p className="text-xs text-slate-400">Booking: {selectedBooking?.bookingId}</p>
              </div>
              <Badge variant="purple">PATHOLOGIST MODE</Badge>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-300">Test Parameter Measured Values:</label>
              {parameters.map((p, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-700/40 items-center">
                  <span className="text-xs font-bold text-slate-200">{p.name}</span>
                  <div>
                    <input
                      type="text"
                      value={p.value}
                      onChange={(e) => {
                        const updated = [...parameters];
                        updated[idx].value = e.target.value;
                        setParameters(updated);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg glass-input text-xs"
                    />
                  </div>
                  <span className="text-xs text-slate-400">{p.unit} ({p.referenceRange})</span>
                  <label className="flex items-center gap-2 text-xs font-bold text-rose-400">
                    <input
                      type="checkbox"
                      checked={p.isAbnormal}
                      onChange={(e) => {
                        const updated = [...parameters];
                        updated[idx].isAbnormal = e.target.checked;
                        setParameters(updated);
                      }}
                    />
                    Flag Abnormal
                  </label>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Pathologist Remarks / Observations</label>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full p-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setIsResultEntryOpen(false)}>
                Cancel
              </Button>
              <Button variant="secondary" type="submit">
                <ShieldCheck className="w-4 h-4 mr-2" /> Verify, Generate PDF & Release Report
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delivery Logs Modal */}
        <Modal isOpen={isLogsOpen} onClose={() => setIsLogsOpen(false)} title="Report Delivery Audit Logs">
          <div className="space-y-3">
            {deliveryLogs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No delivery dispatches recorded yet</p>
            ) : (
              deliveryLogs.map((log) => (
                <div key={log._id} className="p-3 rounded-xl bg-slate-800 border border-slate-700 flex justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-200">Channel: {log.channel}</span>
                    <p className="text-[11px] text-slate-400">Sent by: {log.sentBy?.email}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="success">{log.deliveryStatus}</Badge>
                    <p className="text-[10px] text-slate-500 mt-1">{new Date(log.sentAt).toLocaleString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Modal>
      </main>
    </div>
  );
};
