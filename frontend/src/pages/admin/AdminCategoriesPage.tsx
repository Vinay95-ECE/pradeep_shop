import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { axiosClient } from '../../api/axiosClient';
import { FolderTree, Plus } from 'lucide-react';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<'ALL' | 'PHARMACY' | 'PATHOLOGY'>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    type: 'PATHOLOGY' as 'PHARMACY' | 'PATHOLOGY',
    description: '',
    displayOrder: 0,
  });

  useEffect(() => {
    fetchCategories();
  }, [filterType]);

  const fetchCategories = async () => {
    try {
      const url = filterType === 'ALL' ? '/categories' : `/categories?type=${filterType}`;
      const res = await axiosClient.get(url);
      setCategories(res.data.data || []);
    } catch {
      // ignore
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axiosClient.post('/categories', form);
      setIsAddModalOpen(false);
      setForm({ name: '', type: 'PATHOLOGY', description: '', displayOrder: 0 });
      fetchCategories();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error creating category');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">
              Catalog Taxonomy
            </span>
            <h1 className="text-3xl font-extrabold text-slate-100">Categories</h1>
          </div>
          <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1" /> Add Category
          </Button>
        </div>

        <div className="flex gap-2 mb-6">
          {(['ALL', 'PATHOLOGY', 'PHARMACY'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                filterType === t
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <Card key={cat._id} hoverEffect className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <FolderTree className="w-5 h-5 text-cyan-400" />
                  <Badge variant={cat.type === 'PATHOLOGY' ? 'purple' : 'info'}>{cat.type}</Badge>
                </div>
                <h3 className="text-base font-bold text-slate-100">{cat.name}</h3>
                <p className="text-xs text-slate-400 mt-1">{cat.description || cat.slug}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/60 flex justify-between text-[11px] text-slate-500">
                <span>Order: {cat.displayOrder ?? 0}</span>
                <span className="text-emerald-400 font-semibold">{cat.status}</span>
              </div>
            </Card>
          ))}
        </div>

        <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Create Category">
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Category Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Cardiac Biomarkers"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as 'PHARMACY' | 'PATHOLOGY' })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs bg-slate-900"
              >
                <option value="PATHOLOGY">PATHOLOGY</option>
                <option value="PHARMACY">PHARMACY</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Description</label>
              <input
                type="text"
                placeholder="Optional description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Save Category
              </Button>
            </div>
          </form>
        </Modal>
      </main>
    </div>
  );
};
