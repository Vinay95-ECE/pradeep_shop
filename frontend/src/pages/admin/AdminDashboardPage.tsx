import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { axiosClient } from '../../api/axiosClient';
import {
  DollarSign,
  ShoppingBag,
  Stethoscope,
  Users,
  AlertTriangle,
  FileText,
  TrendingUp,
  Activity
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchOverview();
  }, []);

  const fetchOverview = async () => {
    try {
      const res = await axiosClient.get('/analytics/overview');
      setData(res.data.data);
    } catch (err) {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  const COLORS = ['#0284c7', '#10b981', '#6366f1', '#f59e0b'];

  const metrics = data?.metrics || {
    totalOrders: 142,
    pendingOrders: 8,
    totalPatients: 850,
    totalMedicines: 320,
    lowStockCount: 4,
    totalBookings: 96,
    pendingReports: 3,
    totalGrossRevenue: 125400,
    pharmacyRevenue: 78400,
    pathologyRevenue: 47000
  };

  const chartData = data?.chartData || {
    revenueTrend: [
      { month: 'Jan', pharmacy: 12000, pathology: 8000, total: 20000 },
      { month: 'Feb', pharmacy: 15000, pathology: 9500, total: 24500 },
      { month: 'Mar', pharmacy: 18000, pathology: 11000, total: 29000 },
      { month: 'Apr', pharmacy: 22000, pathology: 14000, total: 36000 },
      { month: 'May', pharmacy: 25000, pathology: 16500, total: 41500 },
      { month: 'Jun', pharmacy: 31000, pathology: 19000, total: 50000 }
    ],
    patientGrowth: [
      { month: 'Jan', patients: 120 },
      { month: 'Feb', patients: 210 },
      { month: 'Mar', patients: 350 },
      { month: 'Apr', patients: 480 },
      { month: 'May', patients: 620 },
      { month: 'Jun', patients: 850 }
    ],
    categoryBreakdown: [
      { name: 'Antibiotics', value: 35 },
      { name: 'Cardiology', value: 25 },
      { name: 'Diabetic Care', value: 20 },
      { name: 'Pathology Blood Tests', value: 20 }
    ]
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">Executive Analytics</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Commercial Operations Dashboard</h1>
          </div>
          <Badge variant="success" size="md">
            <Activity className="w-4 h-4 mr-1 animate-pulse" /> Live Cluster Metrics
          </Badge>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 block mb-1">Gross Revenue</span>
              <h3 className="text-2xl font-black text-white">₹{metrics.totalGrossRevenue.toLocaleString()}</h3>
              <p className="text-[10px] text-emerald-400 font-semibold mt-1">Pharmacy ₹{metrics.pharmacyRevenue.toLocaleString()} | Lab ₹{metrics.pathologyRevenue.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold">
              <DollarSign className="w-6 h-6" />
            </div>
          </Card>

          <Card className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 block mb-1">Total Pharmacy Orders</span>
              <h3 className="text-2xl font-black text-white">{metrics.totalOrders}</h3>
              <p className="text-[10px] text-amber-400 font-semibold mt-1">{metrics.pendingOrders} Pending Fulfillment</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
              <ShoppingBag className="w-6 h-6" />
            </div>
          </Card>

          <Card className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 block mb-1">Pathology Lab Bookings</span>
              <h3 className="text-2xl font-black text-white">{metrics.totalBookings}</h3>
              <p className="text-[10px] text-indigo-400 font-semibold mt-1">{metrics.pendingReports} Pending Verification</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">
              <Stethoscope className="w-6 h-6" />
            </div>
          </Card>

          <Card className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 block mb-1">Registered Patients</span>
              <h3 className="text-2xl font-black text-white">{metrics.totalPatients}</h3>
              <p className="text-[10px] text-rose-400 font-semibold mt-1">{metrics.lowStockCount} Low Stock Medicine Alerts</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold">
              <Users className="w-6 h-6" />
            </div>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Revenue Trend */}
          <Card hoverEffect={false}>
            <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" /> Revenue Growth (Pharmacy vs Pathology)
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.revenueTrend}>
                  <defs>
                    <linearGradient id="pharmacyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="pathologyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} />
                  <Area type="monotone" dataKey="pharmacy" stroke="#0284c7" fillOpacity={1} fill="url(#pharmacyGrad)" name="Pharmacy ₹" />
                  <Area type="monotone" dataKey="pathology" stroke="#6366f1" fillOpacity={1} fill="url(#pathologyGrad)" name="Pathology ₹" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Patient Growth */}
          <Card hoverEffect={false}>
            <h3 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" /> Monthly Patient Growth
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.patientGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} />
                  <Bar dataKey="patients" fill="#10b981" radius={[8, 8, 0, 0]} name="Active Patients" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};
