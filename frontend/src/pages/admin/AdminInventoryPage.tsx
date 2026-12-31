import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { axiosClient } from '../../api/axiosClient';
import { Boxes, Plus, AlertTriangle, RefreshCw } from 'lucide-react';

export const AdminInventoryPage: React.FC = () => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);

  const [adjustment, setAdjustment] = useState({
    medicineId: '',
    type: 'PURCHASE',
    quantityChange: 10,
    remarks: 'Stock refill'
  });

  useEffect(() => {
    fetchTransactions();
    fetchMedicines();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axiosClient.get('/inventory/transactions');
      setTransactions(res.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const fetchMedicines = async () => {
    try {
      const res = await axiosClient.get('/medicines?limit=100');
      setMedicines(res.data.data || []);
      if (res.data.data?.[0]) {
        setAdjustment((prev) => ({ ...prev, medicineId: res.data.data[0]._id }));
      }
    } catch (err) {
      // ignore
    }
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axiosClient.post('/inventory/adjust', adjustment);
      setIsAdjustModalOpen(false);
      fetchTransactions();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error adjusting stock');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">Audit Ledger</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Immutable Inventory Ledger</h1>
          </div>
          <Button variant="primary" onClick={() => setIsAdjustModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Adjust Stock Level
          </Button>
        </div>

        {/* Transactions Table */}
        <Card hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Medicine Name</th>
                  <th className="p-3">Transaction Type</th>
                  <th className="p-3">Stock Delta</th>
                  <th className="p-3">Before → After</th>
                  <th className="p-3">Performed By</th>
                  <th className="p-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="p-3 text-slate-400 font-mono">
                      {new Date(tx.createdAt).toLocaleString()}
                    </td>
                    <td className="p-3 font-bold text-slate-200">{tx.medicineId?.name}</td>
                    <td className="p-3">
                      <Badge variant={tx.quantityChange > 0 ? 'success' : 'danger'}>{tx.type}</Badge>
                    </td>
                    <td className="p-3 font-extrabold">
                      {tx.quantityChange > 0 ? `+${tx.quantityChange}` : tx.quantityChange}
                    </td>
                    <td className="p-3 text-slate-300 font-semibold">
                      {tx.stockBefore} → {tx.stockAfter}
                    </td>
                    <td className="p-3 text-slate-400">{tx.performedBy?.email}</td>
                    <td className="p-3 text-slate-400 italic">{tx.remarks || '---'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Stock Adjustment Modal */}
        <Modal isOpen={isAdjustModalOpen} onClose={() => setIsAdjustModalOpen(false)} title="Record Inventory Stock Adjustment">
          <form onSubmit={handleAdjustStock} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Select Medicine</label>
              <select
                value={adjustment.medicineId}
                onChange={(e) => setAdjustment({ ...adjustment, medicineId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
                required
              >
                {medicines.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} (Current Stock: {m.stock})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Transaction Type</label>
                <select
                  value={adjustment.type}
                  onChange={(e) => setAdjustment({ ...adjustment, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
                >
                  <option value="PURCHASE">PURCHASE (+ Stock)</option>
                  <option value="SALE">SALE (- Stock)</option>
                  <option value="ADJUSTMENT">ADJUSTMENT (+/- Stock)</option>
                  <option value="DAMAGE">DAMAGE (- Stock)</option>
                  <option value="EXPIRY">EXPIRY (- Stock)</option>
                  <option value="SALES_RETURN">SALES RETURN (+ Stock)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Quantity Change</label>
                <input
                  type="number"
                  value={adjustment.quantityChange}
                  onChange={(e) => setAdjustment({ ...adjustment, quantityChange: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Audit Remarks</label>
              <input
                type="text"
                placeholder="Reason for adjustment"
                value={adjustment.remarks}
                onChange={(e) => setAdjustment({ ...adjustment, remarks: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setIsAdjustModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Execute Stock Transaction
              </Button>
            </div>
          </form>
        </Modal>
      </main>
    </div>
  );
};
