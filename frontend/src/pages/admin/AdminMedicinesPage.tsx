import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { axiosClient } from '../../api/axiosClient';
import { Medicine } from '../../types';
import { Pill, Plus, Upload, Search, FileSpreadsheet, CheckCircle2 } from 'lucide-react';

export const AdminMedicinesPage: React.FC = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  const [newMed, setNewMed] = useState({
    name: '',
    genericName: '',
    brandName: '',
    manufacturer: 'PK Pharma Inc.',
    category: '',
    dosageForm: 'Tablet',
    strength: '500mg',
    prescriptionRequired: false,
    MRP: 100,
    sellingPrice: 80,
    taxPercent: 12,
    batchNumber: 'BATCH-2026-01',
    expiryDate: '2027-12-31',
    stock: 100
  });

  const [bulkInput, setBulkInput] = useState('');
  const [bulkResult, setBulkResult] = useState<any>(null);

  useEffect(() => {
    fetchCategories();
    fetchMedicines();
  }, [search]);

  const fetchCategories = async () => {
    try {
      const res = await axiosClient.get('/categories?type=PHARMACY');
      setCategories(res.data.data || []);
      if (res.data.data?.[0]) {
        setNewMed((prev) => ({ ...prev, category: res.data.data[0]._id }));
      }
    } catch (err) {
      // ignore
    }
  };

  const fetchMedicines = async () => {
    try {
      let query = '/medicines?limit=50';
      if (search) query += `&search=${encodeURIComponent(search)}`;
      const res = await axiosClient.get(query);
      setMedicines(res.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const handleCreateMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axiosClient.post('/medicines', newMed);
      setIsAddModalOpen(false);
      fetchMedicines();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error adding medicine');
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsedRows = JSON.parse(bulkInput);
      const res = await axiosClient.post('/medicines/bulk-import', { rows: parsedRows });
      setBulkResult(res.data.data);
      fetchMedicines();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Invalid JSON format or import error');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">Pharmaceutical Catalog</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Medicine Management</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setIsBulkModalOpen(true)}>
              <FileSpreadsheet className="w-4 h-4 mr-2" /> Bulk CSV/JSON Import
            </Button>
            <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" /> Add Medicine
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6 max-w-xs">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search medicine name, SKU, brand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs"
            />
          </div>
        </div>

        {/* Medicine Table */}
        <Card hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Medicine Name</th>
                  <th className="p-3">Generic Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Selling Price / MRP</th>
                  <th className="p-3">Stock Level</th>
                  <th className="p-3">Rx Requirement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {medicines.map((m) => (
                  <tr key={m._id}>
                    <td className="p-3 font-bold text-slate-200">
                      {m.name}
                      <span className="block text-[10px] text-slate-500 font-normal">SKU: {m.SKU}</span>
                    </td>
                    <td className="p-3 text-slate-400 italic">{m.genericName}</td>
                    <td className="p-3 text-slate-300 font-semibold">{m.category?.name}</td>
                    <td className="p-3">
                      <span className="font-extrabold text-cyan-400">₹{m.sellingPrice}</span>{' '}
                      <span className="text-[10px] text-slate-500 line-through">₹{m.MRP}</span>
                    </td>
                    <td className="p-3">
                      <Badge variant={m.stock > m.minimumStock ? 'success' : 'danger'}>
                        {m.stock} Units
                      </Badge>
                    </td>
                    <td className="p-3">
                      {m.prescriptionRequired ? (
                        <Badge variant="warning">Rx Required</Badge>
                      ) : (
                        <Badge variant="gray">OTC</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Add Medicine Modal */}
        <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Pharmaceutical Product" maxWidth="2xl">
          <form onSubmit={handleCreateMedicine} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Brand Name</label>
                <input
                  type="text"
                  placeholder="e.g. Paracetamol 500"
                  value={newMed.name}
                  onChange={(e) => setNewMed({ ...newMed, name: e.target.value, brandName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Generic Name</label>
                <input
                  type="text"
                  placeholder="e.g. Acetaminophen"
                  value={newMed.genericName}
                  onChange={(e) => setNewMed({ ...newMed, genericName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Category</label>
                <select
                  value={newMed.category}
                  onChange={(e) => setNewMed({ ...newMed, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
                  required
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">MRP (₹)</label>
                <input
                  type="number"
                  value={newMed.MRP}
                  onChange={(e) => setNewMed({ ...newMed, MRP: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Selling Price (₹)</label>
                <input
                  type="number"
                  value={newMed.sellingPrice}
                  onChange={(e) => setNewMed({ ...newMed, sellingPrice: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Batch Number</label>
                <input
                  type="text"
                  value={newMed.batchNumber}
                  onChange={(e) => setNewMed({ ...newMed, batchNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Initial Stock</label>
                <input
                  type="number"
                  value={newMed.stock}
                  onChange={(e) => setNewMed({ ...newMed, stock: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Prescription Required?</label>
                <select
                  value={newMed.prescriptionRequired ? 'true' : 'false'}
                  onChange={(e) => setNewMed({ ...newMed, prescriptionRequired: e.target.value === 'true' })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
                >
                  <option value="false">No (OTC)</option>
                  <option value="true">Yes (Rx Only)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Add Medicine
              </Button>
            </div>
          </form>
        </Modal>

        {/* Bulk Import Modal */}
        <Modal isOpen={isBulkModalOpen} onClose={() => setIsBulkModalOpen(false)} title="Bulk Medicine CSV/JSON Import" maxWidth="2xl">
          <form onSubmit={handleBulkImport} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Paste JSON Array of Medicine Rows:
              </label>
              <textarea
                rows={8}
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                placeholder={`[\n  { "name": "Amoxicillin 500mg", "genericName": "Amoxicillin", "brandName": "Amoxil", "manufacturer": "Pharma", "category": "${categories[0]?._id || ''}", "MRP": 150, "sellingPrice": 120, "batchNumber": "B123", "expiryDate": "2027-12-31", "stock": 50 }\n]`}
                className="w-full p-3 rounded-xl glass-input text-xs font-mono"
                required
              />
            </div>

            {bulkResult && (
              <div className="p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs">
                <p className="font-bold text-emerald-400">Imported: {bulkResult.importedCount} rows</p>
                {bulkResult.failedRows?.length > 0 && (
                  <p className="text-rose-400 font-bold mt-1">Failed Rows: {bulkResult.failedRows.length}</p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setIsBulkModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Run Bulk Import
              </Button>
            </div>
          </form>
        </Modal>
      </main>
    </div>
  );
};
