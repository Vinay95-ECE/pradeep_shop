import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { PathologyReport } from '../../types';
import { axiosClient } from '../../api/axiosClient';
import { Download, ShieldCheck, AlertCircle } from 'lucide-react';

interface ReportPDFModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: PathologyReport | null;
}

export const ReportPDFModal: React.FC<ReportPDFModalProps> = ({ isOpen, onClose, report }) => {
  if (!report) return null;

  const handleDownloadPdf = async () => {
    try {
      const res = await axiosClient.get(`/reports/${report._id}/pdf`, { responseType: 'blob' });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.target = '_blank';
      link.download = `${report.reportId}_PK_Pathology_Report.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 5000);
    } catch {
      alert('Unable to download official PDF right now.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Pathology Report: ${report.reportId}`} maxWidth="4xl">
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest block">
              P.K. Pathology Center • Verified Report
            </span>
            <h3 className="text-base font-extrabold text-slate-100">
              {report.testName || report.testId?.testName || 'Clinical Investigation'}
            </h3>
            <p className="text-xs text-slate-400">
              Report Date: {new Date(report.createdAt).toLocaleDateString()} | Verified by Pathologist
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="success">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" /> VERIFIED & RELEASED
            </Badge>

            <Button variant="primary" size="sm" onClick={handleDownloadPdf}>
              <Download className="w-4 h-4 mr-1" /> Download Official PDF
            </Button>
          </div>
        </div>

        {/* Parameters Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3">Test Parameter</th>
                <th className="p-3">Measured Result</th>
                <th className="p-3">Unit</th>
                <th className="p-3">Standard Reference Range</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900/50">
              {report.parameters?.map((p, idx) => (
                <tr key={idx} className={p.isAbnormal ? 'bg-rose-500/10' : ''}>
                  <td className="p-3 font-semibold text-slate-200">{p.name || p.parameterName}</td>
                  <td className="p-3">
                    {p.isAbnormal ? (
                      <span className="font-extrabold text-rose-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {p.value} * (HIGH/LOW)
                      </span>
                    ) : (
                      <span className="font-bold text-emerald-400">{p.value}</span>
                    )}
                  </td>
                  <td className="p-3 text-slate-400">{p.unit || '---'}</td>
                  <td className="p-3 text-slate-400">{p.referenceRange || 'Standard'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Remarks */}
        {report.remarks && (
          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1">
              Pathologist Remarks:
            </h4>
            <p className="text-xs text-slate-300 italic">{report.remarks}</p>
          </div>
        )}
      </div>
    </Modal>
  );
};
