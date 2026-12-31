import React from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { ShieldCheck, Award, Microscope, Pill, Users, HeartPulse } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 w-full">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
            About PK Pathology & Pharmacy
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-2 mb-4">
            Trusted Clinical Diagnostics & Licensed Pharmacy Care
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            PK Pathology & Pharmacy is a commercial healthcare platform combining NABL-accredited
            diagnostic pathology services with a licensed digital pharmacy, batch-tracked inventory,
            and encrypted medical record storage.
          </p>
        </div>

        {/* Facility Photo Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-900">
            <img
              src="/images/pathology-lab.jpg"
              alt="PK Pathology Automated Laboratory"
              className="w-full h-56 object-cover"
            />
            <div className="p-4">
              <h2 className="font-bold text-sm text-slate-100">Automated Diagnostic Laboratory</h2>
              <p className="text-xs text-slate-400 mt-1">
                High-throughput hematology & biochemistry analyzers with barcode sample tracking.
              </p>
            </div>
          </div>
          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-900">
            <img
              src="/images/pharmacy-store.jpg"
              alt="PK Licensed Pharmacy Interior"
              className="w-full h-56 object-cover"
            />
            <div className="p-4">
              <h2 className="font-bold text-sm text-slate-100">Licensed Dispensary & Pharmacy</h2>
              <p className="text-xs text-slate-400 mt-1">
                Temperature-controlled storage with verified batch & expiry compliance.
              </p>
            </div>
          </div>
        </div>

        {/* Clinical Leadership */}
        <div className="mb-14">
          <h2 className="text-2xl font-extrabold text-center mb-8">Clinical Leadership & Specialists</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl overflow-hidden bg-slate-900/80 border border-slate-800">
              <img
                src="/images/lab-incharge.jpg"
                alt="Pradeep Kumar - Lab In-Charge"
                className="w-full h-60 object-cover object-top"
              />
              <div className="p-4">
                <h3 className="font-bold text-base text-slate-100">Pradeep Kumar</h3>
                <p className="text-xs text-cyan-400 font-semibold">
                  Pathology Expert • More than 3 Years Experience & Trusted
                </p>
                <p className="text-xs text-slate-400 mt-2">
                  Oversees diagnostic accuracy, quality control, and verified pathology report release.
                </p>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden bg-slate-900/80 border border-slate-800">
              <img
                src="/images/chief-pharmacist.jpg"
                alt="Dr. Ananya Sharma - Chief Pharmacist"
                className="w-full h-60 object-cover object-top"
              />
              <div className="p-4">
                <h3 className="font-bold text-base text-slate-100">Dr. Ananya Sharma, M.Pharm</h3>
                <p className="text-xs text-emerald-400 font-semibold">Chief Clinical Pharmacist</p>
                <p className="text-xs text-slate-400 mt-2">
                  Leads prescription screening, dosage validation, and authentic medicine procurement.
                </p>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden bg-slate-900/80 border border-slate-800">
              <img
                src="/images/home-collection.jpg"
                alt="Home Sample Collection Team"
                className="w-full h-60 object-cover object-top"
              />
              <div className="p-4">
                <h3 className="font-bold text-base text-slate-100">Home Phlebotomy Division</h3>
                <p className="text-xs text-indigo-400 font-semibold">Doorstep Diagnostic Care</p>
                <p className="text-xs text-slate-400 mt-2">
                  Trained phlebotomists ensuring hygienic, painless sample pickup from home.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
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
