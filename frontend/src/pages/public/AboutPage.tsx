import React from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { ShieldCheck, Award, Microscope, Pill, Users, HeartPulse } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
            About PK Pathology & Pharmacy
          </span>
          <h1 className="text-4xl font-extrabold mt-2 mb-4">
            Trusted Clinical Diagnostics & Licensed Pharmacy Care
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            PK Pathology & Pharmacy is a commercial healthcare platform combining NABL-accredited
            diagnostic pathology services with a licensed digital pharmacy, batch-tracked inventory,
            and encrypted medical record storage.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800">
            <Microscope className="w-8 h-8 text-cyan-400 mb-4" />
            <h2 className="text-lg font-bold mb-2">NABL-Grade Pathology</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every sample undergoes barcoded tracking from collection to pathologist verification
              before digitally signed PDF reports are released.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800">
            <Pill className="w-8 h-8 text-emerald-400 mb-4" />
            <h2 className="text-lg font-bold mb-2">Authentic Medicines</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              100% genuine medicines sourced from verified pharmaceutical suppliers with strict
              batch, expiry, and prescription verification controls.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800">
            <ShieldCheck className="w-8 h-8 text-indigo-400 mb-4" />
            <h2 className="text-lg font-bold mb-2">Privacy-First Architecture</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Patient prescriptions and lab reports are stored in private S3 object storage with
              short-lived signed URLs and immutable audit logs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-8 rounded-2xl bg-slate-900/50 border border-slate-800 text-center">
          <div>
            <Award className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
            <div className="text-2xl font-extrabold">ISO 9001</div>
            <div className="text-xs text-slate-400">Quality Certified Operations</div>
          </div>
          <div>
            <Users className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
            <div className="text-2xl font-extrabold">50,000+</div>
            <div className="text-xs text-slate-400">Patients Served Safely</div>
          </div>
          <div>
            <HeartPulse className="w-6 h-6 text-rose-400 mx-auto mb-2" />
            <div className="text-2xl font-extrabold">24/7</div>
            <div className="text-xs text-slate-400">Emergency Lab & Pharmacy Support</div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
