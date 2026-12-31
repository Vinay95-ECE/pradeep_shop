import React, { useState, useEffect } from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { MedicineCard } from '../../components/pharmacy/MedicineCard';
import { Medicine } from '../../types';
import { axiosClient } from '../../api/axiosClient';
import { Search, Filter } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

export const MedicinesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchMedicines();
  }, [search, selectedCategory]);

  const fetchCategories = async () => {
    try {
      const res = await axiosClient.get('/categories?type=PHARMACY');
      setCategories(res.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const fetchMedicines = async () => {
    setIsLoading(true);
    try {
      let query = `/medicines?limit=50`;
      if (search) query += `&search=${encodeURIComponent(search)}`;
      if (selectedCategory) query += `&category=${selectedCategory}`;

      const res = await axiosClient.get(query);
      setMedicines(res.data.data || []);
    } catch (err) {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">Authentic Pharmacy Store</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Explore Medicines Catalog</h1>
          </div>

          {/* Search Bar */}
          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search medicine name, generic..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-xl glass-input text-xs bg-slate-900 border border-slate-700"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Medicines Grid */}
        {isLoading ? (
          <div className="text-center py-20 text-slate-500">Loading pharmacy catalog...</div>
        ) : medicines.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/40 rounded-2xl border border-slate-800">
            <p className="text-sm font-semibold text-slate-400">No medicines found matching your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {medicines.map((med) => (
              <MedicineCard key={med._id} medicine={med} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
