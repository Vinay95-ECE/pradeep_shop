import React, { useState, useEffect } from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { TestCard } from '../../components/pathology/TestCard';
import { BookingModal } from '../../components/pathology/BookingModal';
import { PathologyTest } from '../../types';
import { axiosClient } from '../../api/axiosClient';
import { Search } from 'lucide-react';

export const PathologyPage: React.FC = () => {
  const [tests, setTests] = useState<PathologyTest[]>([]);
  const [search, setSearch] = useState('');
  const [selectedTest, setSelectedTest] = useState<PathologyTest | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTests();
  }, [search]);

  const fetchTests = async () => {
    setIsLoading(true);
    try {
      let query = '/pathology/tests?limit=50';
      if (search) query += `&search=${encodeURIComponent(search)}`;
      const res = await axiosClient.get(query);
      setTests(res.data.data || []);
    } catch (err) {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  const handleBook = (test: PathologyTest) => {
    setSelectedTest(test);
    setIsBookingOpen(true);
  };

  const handleDelete = async (test: PathologyTest) => {
    if (!window.confirm(`Delete pathology test "${test.testName}"?`)) return;
    try {
      await axiosClient.delete(`/pathology/tests/${test._id}`);
      fetchTests();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error deleting test');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full">
        {/* Clinical Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-800 mb-8 bg-slate-900">
          <img
            src="/images/pathology-lab.jpg"
            alt="PK Pathology Clinical Laboratory"
            className="w-full h-40 sm:h-52 object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
          <div className="absolute inset-0 p-6 flex items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-widest block mb-1">
                Trusted Diagnostic Center • 3+ Years Experience
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                Accurate Reports by Pathology Expert Pradeep Kumar
              </h2>
              <p className="text-xs text-slate-300 mt-1 max-w-md">
                Free doorstep sample pickup available from 6:00 AM – 10:00 PM with instant digital PDF reports.
              </p>
            </div>
            <img
              src="/images/lab-incharge.jpg"
              alt="Lab In-Charge"
              className="hidden sm:block w-20 h-20 rounded-2xl object-cover object-top border-2 border-cyan-500/40 shrink-0"
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block">Diagnostic Lab Services</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Pathology Test Catalog</h1>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search pathology test name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-slate-500">Loading diagnostic test packages...</div>
        ) : tests.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/40 rounded-2xl border border-slate-800">
            <p className="text-sm font-semibold text-slate-400">No pathology tests found matching your search</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tests.map((t) => (
              <TestCard key={t._id} test={t} onBook={handleBook} onDelete={handleDelete} />
            ))}
          </div>
        )}

        <BookingModal
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
          test={selectedTest}
        />
      </main>

      <Footer />
    </div>
  );
};
