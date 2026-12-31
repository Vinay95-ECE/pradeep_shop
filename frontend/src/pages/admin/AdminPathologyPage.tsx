import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { axiosClient } from '../../api/axiosClient';
import { PathologyTest } from '../../types';
import { Stethoscope, Plus, Search, TestTube, Trash2 } from 'lucide-react';

export const AdminPathologyPage: React.FC = () => {
  const [tests, setTests] = useState<PathologyTest[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [samples, setSamples] = useState<any[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newTest, setNewTest] = useState({
    testName: '',
    category: '',
    sampleType: 'Blood',
    preparationInstructions: 'Fasting 8-10 hours recommended',
    price: 999,
    discountedPrice: 799,
    turnaroundTime: '24 Hours',
    parameters: [
      { name: 'Hemoglobin', unit: 'g/dL', referenceRange: '13.0 - 17.0' },
      { name: 'Total Leucocyte Count (TLC)', unit: '/cumm', referenceRange: '4000 - 11000' }
    ]
  });

  useEffect(() => {
    fetchCategories();
    fetchTests();
    fetchSamples();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axiosClient.get('/categories?type=PATHOLOGY');
      setCategories(res.data.data || []);
      if (res.data.data?.[0]) {
        setNewTest((prev) => ({ ...prev, category: res.data.data[0]._id }));
      }
    } catch (err) {
      // ignore
    }
  };

  const fetchTests = async () => {
    try {
      const res = await axiosClient.get('/pathology/tests?limit=50');
      setTests(res.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const fetchSamples = async () => {
    try {
      const res = await axiosClient.get('/pathology/samples');
      setSamples(res.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axiosClient.post('/pathology/tests', newTest);
      setIsAddModalOpen(false);
      fetchTests();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error creating test');
    }
  };

  const handleDeleteTest = async (test: PathologyTest) => {
    if (!window.confirm(`Delete pathology test "${test.testName}"?`)) return;
    try {
      await axiosClient.delete(`/pathology/tests/${test._id}`);
      fetchTests();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error deleting test');
    }
  };

  const handleSampleStatus = async (sampleId: string, status: string) => {
    try {
      await axiosClient.patch(`/pathology/samples/${sampleId}/status`, { status });
      fetchSamples();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error updating sample');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block">Lab Operations</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Pathology Test Catalog & Sample Tracker</h1>
          </div>
          <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Add Pathology Test Package
          </Button>
        </div>

        {/* Tests Grid */}
        <h3 className="text-lg font-bold text-slate-200 mb-4">Active Test Catalog ({tests.length})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {tests.map((t) => (
            <Card key={t._id} className="flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-1">
                  {t.category?.name}
                </span>
                <h4 className="text-base font-bold text-slate-100 mb-1">{t.testName}</h4>
                <p className="text-xs text-slate-400 mb-2">Sample: {t.sampleType} | Report: {t.turnaroundTime}</p>
                <div className="text-xs font-bold text-cyan-400 mb-3">
                  ₹{t.discountedPrice || t.price}{' '}
                  {t.discountedPrice && <span className="text-[10px] text-slate-500 line-through">₹{t.price}</span>}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/60">
                <Badge variant="purple">{t.parameters?.length || 0} Parameters</Badge>
                <Button variant="danger" size="sm" onClick={() => handleDeleteTest(t)}>
                  <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Sample Tracker */}
        <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
          <TestTube className="w-5 h-5 text-emerald-400" /> Lab Sample Lifecycle Tracker
        </h3>
        <Card hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Sample ID</th>
                  <th className="p-3">Booking Reference</th>
                  <th className="p-3">Sample Type</th>
                  <th className="p-3">Lifecycle Status</th>
                  <th className="p-3 text-right">Update Lifecycle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {samples.map((s) => (
                  <tr key={s._id}>
                    <td className="p-3 font-bold text-emerald-400 font-mono">{s.sampleId}</td>
                    <td className="p-3 text-slate-300">{s.bookingId?.bookingId || 'Ref Booking'}</td>
                    <td className="p-3 text-slate-400">{s.sampleType}</td>
                    <td className="p-3">
                      <Badge variant="purple">{s.status}</Badge>
                    </td>
                    <td className="p-3 text-right">
                      <select
                        value={s.status}
                        onChange={(e) => handleSampleStatus(s._id, e.target.value)}
                        className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs text-cyan-400 font-bold"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="COLLECTED">COLLECTED</option>
                        <option value="RECEIVED">RECEIVED</option>
                        <option value="PROCESSING">PROCESSING</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Add Test Modal */}
        <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Create Diagnostic Pathology Test">
          <form onSubmit={handleCreateTest} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Test Name</label>
              <input
                type="text"
                placeholder="e.g. Full Body Thyroid Profile"
                value={newTest.testName}
                onChange={(e) => setNewTest({ ...newTest, testName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Category</label>
                <select
                  value={newTest.category}
                  onChange={(e) => setNewTest({ ...newTest, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
                  required
                >
                  {categories.length === 0 && (
                    <option value="">No categories found</option>
                  )}
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Sample Type</label>
                <input
                  type="text"
                  value={newTest.sampleType}
                  onChange={(e) => setNewTest({ ...newTest, sampleType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Price (₹)</label>
                <input
                  type="number"
                  value={newTest.price}
                  onChange={(e) => setNewTest({ ...newTest, price: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Discounted Price (₹)</label>
                <input
                  type="number"
                  value={newTest.discountedPrice}
                  onChange={(e) => setNewTest({ ...newTest, discountedPrice: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Create Pathology Package
              </Button>
            </div>
          </form>
        </Modal>
      </main>
    </div>
  );
};
