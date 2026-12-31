import React, { useState, useEffect } from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { MedicineCard } from '../../components/pharmacy/MedicineCard';
import { TestCard } from '../../components/pathology/TestCard';
import { BookingModal } from '../../components/pathology/BookingModal';
import { PrescriptionUploadModal } from '../../components/pharmacy/PrescriptionUploadModal';
import { Medicine, PathologyTest, Offer } from '../../types';
import { axiosClient } from '../../api/axiosClient';
import { Search, ShieldCheck, Truck, Clock, Sparkles, Upload, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const LandingPage: React.FC = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [tests, setTests] = useState<PathologyTest[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTest, setSelectedTest] = useState<PathologyTest | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isRxUploadOpen, setIsRxUploadOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [medRes, testRes, offerRes] = await Promise.all([
        axiosClient.get('/medicines?limit=4'),
        axiosClient.get('/pathology/tests?limit=4'),
        axiosClient.get('/offers/active')
      ]);
      setMedicines(medRes.data.data || []);
      setTests(testRes.data.data || []);
      setOffers(offerRes.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const handleBookTest = (test: PathologyTest) => {
    setSelectedTest(test);
    setIsBookingOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 border-b border-slate-800">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-r from-cyan-600/20 via-indigo-600/20 to-purple-600/20 blur-3xl rounded-full -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-extrabold mb-6">
            <Sparkles className="w-4 h-4" /> Commercial Healthcare & Diagnostics Platform
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-100 tracking-tight leading-tight max-w-4xl mx-auto mb-6">
            PK Pathology & Pharmacy <br />
            <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              Precision Diagnostics & Authentic Medicines
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-8">
            NABL-accredited pathology test reports, fast home sample collection, 100% genuine pharmaceutical inventory, and encrypted private S3 record storage.
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-3 mb-12">
            <div className="relative flex-1">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search medicines, generic names, or pathology tests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl glass-input text-sm"
              />
            </div>
            <Link to={`/medicines?search=${encodeURIComponent(searchQuery)}`}>
              <button className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-sm transition-all shadow-lg shadow-cyan-500/25">
                Search Catalog
              </button>
            </Link>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setIsRxUploadOpen(true)}
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-bold text-sm border border-cyan-500/30 flex items-center gap-2 transition-all shadow-lg"
            >
              <Upload className="w-4 h-4" /> Upload Doctor Prescription
            </button>
            <Link
              to="/pathology"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-sm flex items-center gap-2 transition-all shadow-lg shadow-cyan-600/20"
            >
              Book Pathology Test <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Badges */}
      <section className="py-8 bg-slate-900/50 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex items-center justify-center gap-3">
            <ShieldCheck className="w-8 h-8 text-cyan-400" />
            <div className="text-left">
              <h4 className="text-xs font-bold text-slate-200">100% Genuine</h4>
              <p className="text-[10px] text-slate-400">Verified Drug Batches</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            <div className="text-left">
              <h4 className="text-xs font-bold text-slate-200">NABL Accredited</h4>
              <p className="text-[10px] text-slate-400">Pathologist Verified</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Truck className="w-8 h-8 text-indigo-400" />
            <div className="text-left">
              <h4 className="text-xs font-bold text-slate-200">Express Delivery</h4>
              <p className="text-[10px] text-slate-400">Same-day Dispatch</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Clock className="w-8 h-8 text-purple-400" />
            <div className="text-left">
              <h4 className="text-xs font-bold text-slate-200">24/7 Diagnostics</h4>
              <p className="text-[10px] text-slate-400">Home Sample Pickup</p>
            </div>
          </div>
        </div>
      </section>

      {/* Active Offers Banner Carousel */}
      {offers.length > 0 && (
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">Special Campaigns</span>
              <h2 className="text-2xl font-extrabold text-slate-100">Featured Promotional Offers</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {offers.map((offer) => (
              <div
                key={offer._id}
                className="p-6 rounded-2xl bg-gradient-to-r from-cyan-950/60 to-indigo-950/60 border border-cyan-500/30 flex justify-between items-center"
              >
                <div>
                  <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-[10px] font-extrabold uppercase mb-2 inline-block">
                    Use Code: {offer.couponCode || 'PKFESTIVAL'}
                  </span>
                  <h3 className="text-lg font-bold text-slate-100 mb-1">{offer.title}</h3>
                  <p className="text-xs text-slate-400">{offer.description || 'Limited-time special healthcare discount'}</p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-cyan-400">{offer.discountValue}% OFF</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Medicines */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">Pharmacy Store</span>
            <h2 className="text-2xl font-extrabold text-slate-100">Popular Essential Medicines</h2>
          </div>
          <Link to="/medicines" className="text-xs font-bold text-cyan-400 hover:underline">
            View All Medicines →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {medicines.map((med) => (
            <MedicineCard key={med._id} medicine={med} />
          ))}
        </div>
      </section>

      {/* Pathology Tests */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block">Diagnostic Lab</span>
            <h2 className="text-2xl font-extrabold text-slate-100">Featured Pathology Test Packages</h2>
          </div>
          <Link to="/pathology" className="text-xs font-bold text-cyan-400 hover:underline">
            View All Tests →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tests.map((t) => (
            <TestCard key={t._id} test={t} onBook={handleBookTest} />
          ))}
        </div>
      </section>

      {/* Booking & Prescription Modals */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        test={selectedTest}
      />
      <PrescriptionUploadModal
        isOpen={isRxUploadOpen}
        onClose={() => setIsRxUploadOpen(false)}
      />

      <Footer />
    </div>
  );
};
