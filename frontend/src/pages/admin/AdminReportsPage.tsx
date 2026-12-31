import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { axiosClient } from '../../api/axiosClient';
import {
  DISEASE_REPORT_TEMPLATES,
  ReportParameterRow,
  recalculateDiseaseParameters,
  evaluateAbnormalFlags
} from '../../constants/pathologyTemplates';
import {
  ShieldCheck,
  Send,
  RotateCw,
  FileText,
  Download,
  Plus,
  Calculator,
  Trash2,
  UserPlus
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

export const AdminReportsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isPathologist = ['PATHOLOGIST', 'SUPER_ADMIN', 'ADMIN'].includes(user?.role || '');

  const [bookings, setBookings] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);

  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('CBC');
  const [testName, setTestName] = useState<string>('Complete Blood Count (CBC)');
  const [categoryName, setCategoryName] = useState<string>('Hematology');
  const [ageGender, setAgeGender] = useState<string>('30 Yrs / Male');
  const [referredBy, setReferredBy] = useState<string>('Self / Pradeep Kumar');

  const [isResultEntryOpen, setIsResultEntryOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parameters, setParameters] = useState<ReportParameterRow[]>(
    recalculateDiseaseParameters('CBC', DISEASE_REPORT_TEMPLATES[0].parameters)
  );
  const [remarks, setRemarks] = useState(DISEASE_REPORT_TEMPLATES[0].defaultRemarks);

  const [deliveryLogs, setDeliveryLogs] = useState<any[]>([]);
  const [isLogsOpen, setIsLogsOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [bRes, rRes, pRes] = await Promise.all([
        axiosClient.get('/pathology/bookings'),
        axiosClient.get('/reports'),
        axiosClient.get('/patients?limit=100')
      ]);
      setBookings(bRes.data.data || []);
      setReports(rRes.data.data || []);
      const patientList = pRes.data.data || [];
      setPatients(patientList);
      if (patientList[0] && !selectedPatientId) {
        setSelectedPatientId(patientList[0]._id);
      }
    } catch {
      // ignore
    }
  };

  const applyDiseaseTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tpl = DISEASE_REPORT_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setTestName(tpl.testName);
    setCategoryName(tpl.categoryName);
    setParameters(recalculateDiseaseParameters(templateId, tpl.parameters));
    setRemarks(tpl.defaultRemarks);
  };

  const inferTemplateFromTestName = (name: string): string => {
    const lower = name.toLowerCase();
    if (lower.includes('liver') || lower.includes('lft') || lower.includes('jaundice')) return 'LFT';
    if (lower.includes('lipid') || lower.includes('cholesterol')) return 'LIPID';
    if (lower.includes('kidney') || lower.includes('kft') || lower.includes('renal')) return 'KFT';
    if (lower.includes('sugar') || lower.includes('hba1c') || lower.includes('diab')) return 'DIABETES';
    if (lower.includes('thyroid') || lower.includes('tsh')) return 'THYROID';
    if (lower.includes('fever') || lower.includes('widal') || lower.includes('dengue') || lower.includes('malaria')) return 'FEVER';
    if (lower.includes('urine')) return 'URINE';
    return 'CBC';
  };

  const handleOpenResultEntry = (booking: any) => {
    setSelectedBooking(booking);
    setSelectedPatientId(booking.patientId?._id || booking.patientId || '');
    const bookedTest = booking.tests?.[0];
    const bookedName = bookedTest?.testName || 'Complete Blood Count (CBC)';
    const inferredTplId = inferTemplateFromTestName(bookedName);

    if (bookedTest?.parameters?.length > 0 && inferredTplId === 'CBC' && !bookedName.toLowerCase().includes('cbc') && !bookedName.toLowerCase().includes('blood')) {
      setSelectedTemplateId('CUSTOM');
      setTestName(bookedName);
      setCategoryName('Pathology Diagnostics');
      setParameters(
        bookedTest.parameters.map((p: any) => ({
          name: p.name,
          value: '',
          unit: p.unit || '',
          referenceRange: p.referenceRange || 'Standard',
          normalMin: p.normalMin,
          normalMax: p.normalMax,
          isAbnormal: false
        }))
      );
      setRemarks('Correlate clinically with patient history.');
    } else {
      applyDiseaseTemplate(inferredTplId);
      if (bookedTest?.testName) setTestName(bookedTest.testName);
    }

    const gender = booking.patientId?.gender || 'Adult';
    setAgeGender(gender);
    setIsResultEntryOpen(true);
  };

  const handleOpenDirectReport = () => {
    setSelectedBooking(null);
    if (!selectedPatientId && patients[0]) {
      setSelectedPatientId(patients[0]._id);
    }
    applyDiseaseTemplate('CBC');
    setIsResultEntryOpen(true);
  };

  const handleParamChange = (idx: number, field: keyof ReportParameterRow, val: any) => {
    const next = parameters.map((row, i) => (i === idx ? { ...row, [field]: val } : row));
    if (field === 'value') {
      const recalculated =
        selectedTemplateId === 'CUSTOM'
          ? evaluateAbnormalFlags(next)
          : recalculateDiseaseParameters(selectedTemplateId, next);
      setParameters(recalculated);
    } else {
      setParameters(next);
    }
  };

  const handleAddCustomParam = () => {
    setParameters([
      ...parameters,
      { name: '', value: '', unit: '', referenceRange: '', isAbnormal: false }
    ]);
  };

  const handleRemoveParam = (idx: number) => {
    setParameters(parameters.filter((_, i) => i !== idx));
  };

  const submitAndRelease = async (sendImmediately: boolean) => {
    if (!selectedPatientId) {
      alert('Please select a patient first.');
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanParams = parameters
        .filter((p) => p.name.trim() !== '')
        .map(({ name, value, unit, referenceRange, isAbnormal }) => ({
          name,
          value: value || '-',
          unit,
          referenceRange,
          isAbnormal
        }));

      const res = await axiosClient.post('/reports/results', {
        bookingId: selectedBooking?._id,
        testId: selectedBooking?.tests?.[0]?._id || selectedBooking?.tests?.[0],
        testName,
        categoryName,
        ageGender,
        referredBy,
        patientId: selectedPatientId,
        parameters: cleanParams,
        remarks
      });

      const report = res.data.data;
      await axiosClient.post(`/reports/${report._id}/verify-release`);

      if (sendImmediately) {
        await axiosClient.post(`/reports/${report._id}/send`, { channel: 'IN_APP' });
        alert('Report verified, P.K. Pathology PDF generated, and sent directly to the patient!');
      } else {
        alert('Report verified, P.K. Pathology PDF generated, and released!');
      }

      setIsResultEntryOpen(false);
      fetchDashboardData();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error releasing report');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPdf = async (reportId: string, reportCode: string) => {
    try {
      const res = await axiosClient.get(`/reports/${reportId}/pdf`, { responseType: 'blob' });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.target = '_blank';
      link.download = `${reportCode}_PK_Pathology_Report.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 5000);
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Could not download report PDF');
    }
  };

  const handleSendReport = async (reportId: string) => {
    try {
      await axiosClient.post(`/reports/${reportId}/send`, { channel: 'IN_APP' });
      alert('Verified PDF report notification sent directly to patient!');
      fetchDashboardData();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error sending report');
    }
  };

  const handleViewDeliveryLogs = async (reportId: string) => {
    try {
      const res = await axiosClient.get(`/reports/${reportId}/delivery-logs`);
      setDeliveryLogs(res.data.data || []);
      setIsLogsOpen(true);
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-8 overflow-y-auto custom-scrollbar">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block">
              P.K. Pathology Center • NABL Workflow
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">
              Pathology Report Builder & Release
            </h1>
          </div>
          {isPathologist && (
            <Button variant="primary" onClick={handleOpenDirectReport}>
              <UserPlus className="w-4 h-4 mr-2" /> Create Direct Disease Report
            </Button>
          )}
        </div>

        {/* Worklist / Pending Verification */}
        <h3 className="text-lg font-bold text-slate-200 mb-4">
          Patient Bookings Worklist ({bookings.length})
        </h3>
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
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">
                      No patient bookings yet. Use "Create Direct Disease Report" above to generate a report for any patient.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
                    <tr key={b._id}>
                      <td className="p-3 font-bold text-slate-200">{b.bookingId}</td>
                      <td className="p-3 text-slate-300 font-semibold">
                        {b.patientId?.firstName ? `${b.patientId.firstName} ${b.patientId.lastName}` : 'Patient Record'}
                      </td>
                      <td className="p-3 text-cyan-400 font-semibold">{b.tests?.[0]?.testName || 'Lab Test'}</td>
                      <td className="p-3">
                        <Badge variant="purple">{b.status}</Badge>
                      </td>
                      <td className="p-3 text-right">
                        {isPathologist ? (
                          <Button variant="secondary" size="sm" onClick={() => handleOpenResultEntry(b)}>
                            <FileText className="w-3.5 h-3.5 mr-1" /> Enter Results & Send
                          </Button>
                        ) : (
                          <span className="text-[11px] text-slate-500 italic">Pathologist Only</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Released Reports Section */}
        <h3 className="text-lg font-bold text-slate-200 mb-4">
          Released & Authenticated Reports ({reports.length})
        </h3>
        <Card hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Report ID</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Test / Disease Panel</th>
                  <th className="p-3">Verification State</th>
                  <th className="p-3">Official PDF</th>
                  <th className="p-3 text-right">Send / Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-500">
                      No pathology reports generated yet.
                    </td>
                  </tr>
                ) : (
                  reports.map((rep) => (
                    <tr key={rep._id}>
                      <td className="p-3 font-bold text-slate-200">{rep.reportId}</td>
                      <td className="p-3 text-slate-300">
                        {rep.patientId?.firstName ? `${rep.patientId.firstName} ${rep.patientId.lastName}` : 'Patient'}
                      </td>
                      <td className="p-3 text-slate-300 font-semibold">
                        {rep.testName || rep.testId?.testName || 'Clinical Investigation'}
                      </td>
                      <td className="p-3">
                        <Badge variant="success">
                          <ShieldCheck className="w-3 h-3 mr-1" /> {rep.releaseStatus || 'VERIFIED'}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(rep._id, rep.reportId)}
                          className="text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
                        >
                          <Download className="w-3.5 h-3.5" /> Download P.K. PDF
                        </button>
                      </td>
                      <td className="p-3 text-right flex justify-end gap-2">
                        <Button variant="primary" size="sm" onClick={() => handleSendReport(rep._id)}>
                          <Send className="w-3.5 h-3.5 mr-1" /> Send to Patient
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleViewDeliveryLogs(rep._id)}>
                          <RotateCw className="w-3.5 h-3.5 mr-1" /> Audit
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Disease-Specific Result Entry & Verification Modal */}
        <Modal
          isOpen={isResultEntryOpen}
          onClose={() => setIsResultEntryOpen(false)}
          title="P.K. Pathology Center — Disease-Specific Report Builder"
          maxWidth="5xl"
        >
          <div className="space-y-4">
            {/* Patient + Disease Template Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-800/70 border border-slate-700/60">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Select Patient</label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => {
                    setSelectedPatientId(e.target.value);
                    const found = patients.find((p) => p._id === e.target.value);
                    if (found?.gender) setAgeGender(found.gender);
                  }}
                  disabled={Boolean(selectedBooking)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
                >
                  <option value="">-- Choose Patient --</option>
                  {patients.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.firstName} {p.lastName} ({p.patientId} • {p.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-cyan-400 mb-1">
                  Disease / Investigation Template (Auto-Calculates Indices)
                </label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => applyDiseaseTemplate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900 border border-cyan-500/40"
                >
                  {DISEASE_REPORT_TEMPLATES.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.diseaseLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Report Header Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Investigation / Test Title</label>
                <input
                  type="text"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Age / Gender</label>
                <input
                  type="text"
                  value={ageGender}
                  onChange={(e) => setAgeGender(e.target.value)}
                  placeholder="e.g. 32 Yrs / Male"
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Referred By</label>
                <input
                  type="text"
                  value={referredBy}
                  onChange={(e) => setReferredBy(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>
            </div>

            {/* Parameters & Auto-Calculator Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-cyan-400" />
                  Observed Values & Auto-Calculated Clinical Indices
                </span>
                <Button variant="outline" size="sm" type="button" onClick={handleAddCustomParam}>
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add Parameter
                </Button>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {parameters.map((p, idx) => (
                  <div
                    key={idx}
                    className={`grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl border items-center ${
                      p.isAbnormal
                        ? 'bg-rose-950/30 border-rose-500/40'
                        : p.isCalculated
                        ? 'bg-cyan-950/20 border-cyan-500/30'
                        : 'bg-slate-800/40 border-slate-700/40'
                    }`}
                  >
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={p.name}
                        placeholder="Parameter Name"
                        onChange={(e) => handleParamChange(idx, 'name', e.target.value)}
                        className="w-full px-2 py-1 rounded-lg glass-input text-xs font-semibold"
                      />
                      {p.isCalculated && (
                        <span className="text-[10px] text-cyan-400 font-semibold block mt-0.5">
                          Auto: {p.formulaHint}
                        </span>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={p.value}
                        placeholder="Result"
                        onChange={(e) => handleParamChange(idx, 'value', e.target.value)}
                        className={`w-full px-2.5 py-1.5 rounded-lg glass-input text-xs font-bold ${
                          p.isAbnormal ? 'text-rose-300' : 'text-emerald-300'
                        }`}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={p.unit}
                        placeholder="Unit"
                        onChange={(e) => handleParamChange(idx, 'unit', e.target.value)}
                        className="w-full px-2 py-1 rounded-lg glass-input text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={p.referenceRange}
                        placeholder="Ref Range"
                        onChange={(e) => handleParamChange(idx, 'referenceRange', e.target.value)}
                        className="w-full px-2 py-1 rounded-lg glass-input text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between gap-2">
                      <label className="flex items-center gap-1.5 text-[11px] font-bold text-rose-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={p.isAbnormal}
                          onChange={(e) => handleParamChange(idx, 'isAbnormal', e.target.checked)}
                        />
                        Abnormal
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveParam(idx)}
                        className="p-1 text-slate-500 hover:text-rose-400"
                        title="Remove row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Pathologist Remarks / Clinical Impression
              </label>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full p-2.5 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-slate-800">
              <Button variant="outline" type="button" onClick={() => setIsResultEntryOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="secondary"
                type="button"
                isLoading={isSubmitting}
                onClick={() => submitAndRelease(false)}
              >
                <ShieldCheck className="w-4 h-4 mr-1.5" /> Verify & Generate PDF
              </Button>
              <Button
                variant="primary"
                type="button"
                isLoading={isSubmitting}
                onClick={() => submitAndRelease(true)}
              >
                <Send className="w-4 h-4 mr-1.5" /> Verify & Send Directly to Patient
              </Button>
            </div>
          </div>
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
