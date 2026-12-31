import React, { useState, useEffect } from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { PrescriptionUploadModal } from '../../components/pharmacy/PrescriptionUploadModal';
import { ReportPDFModal } from '../../components/pathology/ReportPDFModal';
import { Order, PathologyBooking, PathologyReport } from '../../types';
import { axiosClient } from '../../api/axiosClient';
import { Link } from 'react-router-dom';
import { ShoppingBag, Calendar, FileText, Download, Upload, ShieldCheck, Activity, Stethoscope, Pill } from 'lucide-react';

export const PatientDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'orders' | 'bookings' | 'reports' | 'prescriptions'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [bookings, setBookings] = useState<PathologyBooking[]>([]);
  const [reports, setReports] = useState<PathologyReport[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);

  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<PathologyReport | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  useEffect(() => {
    fetchPatientData();
  }, []);

  const fetchPatientData = async () => {
    try {
      const [ordRes, bookRes, repRes, rxRes] = await Promise.all([
        axiosClient.get('/orders/patient'),
        axiosClient.get('/pathology/bookings/patient'),
        axiosClient.get('/reports/patient'),
        axiosClient.get('/prescriptions/patient')
      ]);
      setOrders(ordRes.data.data || []);
      setBookings(bookRes.data.data || []);
      setReports(repRes.data.data || []);
      setPrescriptions(rxRes.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const openReportModal = (rep: PathologyReport) => {
    setSelectedReport(rep);
    setIsReportModalOpen(true);
  };

  const downloadOfficialPdf = async (report: PathologyReport) => {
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
      alert('Unable to download PDF report right now.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">Patient Portal</span>
            <h1 className="text-3xl font-extrabold text-slate-100">My Health & Medical Records</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/pathology">
              <Button variant="secondary" size="sm">
                <Stethoscope className="w-4 h-4 mr-2 text-indigo-400" /> Book Lab Test
              </Button>
            </Link>
            <Link to="/medicines">
              <Button variant="secondary" size="sm">
                <Pill className="w-4 h-4 mr-2 text-emerald-400" /> Order Medicines
              </Button>
            </Link>
            <Button variant="primary" size="sm" onClick={() => setIsRxModalOpen(true)}>
              <Upload className="w-4 h-4 mr-2" /> Upload Prescription
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 gap-6 mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'orders' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Pharmacy Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'bookings' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-4 h-4" /> Lab Appointments ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'reports' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Verified Pathology Reports ({reports.length})
          </button>
          <button
            onClick={() => setActiveTab('prescriptions')}
            className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'prescriptions' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" /> My Prescriptions ({prescriptions.length})
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <Card className="text-center py-12">
                <p className="text-sm text-slate-400">No pharmacy orders placed yet</p>
              </Card>
            ) : (
              orders.map((ord) => (
                <Card key={ord._id} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-extrabold text-slate-100">{ord.orderId}</span>
                      <Badge variant={ord.paymentStatus === 'PAID' ? 'success' : 'warning'}>{ord.paymentStatus}</Badge>
                      <Badge variant="info">{ord.status}</Badge>
                    </div>
                    <p className="text-xs text-slate-400">
                      Ordered on {new Date(ord.createdAt).toLocaleDateString()} • {ord.items?.length || 0} items
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-extrabold text-cyan-400">₹{ord.totalAmount}</span>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <Card className="text-center py-12">
                <p className="text-sm text-slate-400">No lab appointments booked yet</p>
              </Card>
            ) : (
              bookings.map((b) => (
                <Card key={b._id} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-extrabold text-slate-100">{b.bookingId}</span>
                      <Badge variant="purple">{b.status}</Badge>
                    </div>
                    <p className="text-xs text-slate-400">
                      Slot: {new Date(b.bookingDate || b.appointmentDate || b.createdAt).toLocaleDateString()} ({b.timeSlot})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-extrabold text-cyan-400">₹{b.totalAmount}</span>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="space-y-4">
            {reports.length === 0 ? (
              <Card className="text-center py-12">
                <p className="text-sm text-slate-400">No released pathology reports available</p>
              </Card>
            ) : (
              reports.map((rep) => (
                <Card key={rep._id} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-extrabold text-slate-100">{rep.reportId}</span>
                      <Badge variant="success">
                        <ShieldCheck className="w-3 h-3 mr-1" /> VERIFIED & RELEASED
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-300 font-semibold">{rep.testName || rep.testId?.testName || 'Pathology Investigation'}</p>
                    <p className="text-[11px] text-slate-500">Verified Date: {new Date(rep.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button variant="glass" size="sm" onClick={() => openReportModal(rep)}>
                      View Detailed Results
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => downloadOfficialPdf(rep)}>
                      <Download className="w-4 h-4 mr-1" /> PDF Report
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'prescriptions' && (
          <div className="space-y-4">
            {prescriptions.length === 0 ? (
              <Card className="text-center py-12">
                <p className="text-sm text-slate-400">No doctor prescriptions uploaded yet</p>
              </Card>
            ) : (
              prescriptions.map((rx) => (
                <Card key={rx._id} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-extrabold text-slate-100">{rx.prescriptionId}</span>
                      <Badge variant={rx.status === 'APPROVED' ? 'success' : rx.status === 'REJECTED' ? 'danger' : 'warning'}>
                        {rx.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-400">
                      File: {rx.originalFileName} | Doctor: {rx.doctorName || 'Self'}
                    </p>
                  </div>
                  {rx.signedUrl && (
                    <a href={rx.signedUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm">
                        View Private Doc
                      </Button>
                    </a>
                  )}
                </Card>
              ))
            )}
          </div>
        )}

        <PrescriptionUploadModal
          isOpen={isRxModalOpen}
          onClose={() => setIsRxModalOpen(false)}
          onSuccess={fetchPatientData}
        />

        <ReportPDFModal
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          report={selectedReport}
        />
      </main>

      <Footer />
    </div>
  );
};
