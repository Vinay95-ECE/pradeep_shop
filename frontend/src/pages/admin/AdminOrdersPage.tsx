import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { axiosClient } from '../../api/axiosClient';
import { Order } from '../../types';
import { ShoppingBag, Truck, CheckCircle2 } from 'lucide-react';

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axiosClient.get('/orders/patient');
      setOrders(res.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      await axiosClient.patch(`/orders/${orderId}/status`, { status });
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error updating status');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">Fulfillment Pipeline</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Order Management</h1>
          </div>
        </div>

        <Card hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Total Amount</th>
                  <th className="p-3">Payment Status</th>
                  <th className="p-3">Fulfillment Status</th>
                  <th className="p-3 text-right">Update Order Pipeline State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {orders.map((ord) => (
                  <tr key={ord._id}>
                    <td className="p-3 font-bold text-slate-200">{ord.orderId}</td>
                    <td className="p-3 font-extrabold text-cyan-400">₹{ord.totalAmount}</td>
                    <td className="p-3">
                      <Badge variant={ord.paymentStatus === 'PAID' ? 'success' : 'warning'}>{ord.paymentStatus}</Badge>
                    </td>
                    <td className="p-3">
                      <Badge variant="info">{ord.status}</Badge>
                    </td>
                    <td className="p-3 text-right">
                      <select
                        value={ord.status}
                        onChange={(e) => handleUpdateStatus(ord._id, e.target.value)}
                        className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs text-cyan-400 font-bold"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="PROCESSING">PROCESSING</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                        <option value="REFUNDED">REFUNDED</option>
                      </select>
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
