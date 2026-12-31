import React from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';

export const TermsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-extrabold mb-6">Terms & Conditions</h1>
        <div className="space-y-5 text-sm text-slate-300 leading-relaxed">
          <p>
            By accessing or placing an order or booking a pathology test on PK Pathology & Pharmacy,
            you agree to the following clinical and commercial terms.
          </p>
          <section>
            <h2 className="text-lg font-bold text-slate-100 mb-2">1. Prescription Verification</h2>
            <p className="text-slate-400 text-xs leading-relaxed">
              Schedule-H and prescription-required medicines cannot be dispensed without a valid,
              pharmacist-verified medical prescription from a registered practitioner.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-slate-100 mb-2">2. Diagnostic Sample Collection</h2>
            <p className="text-slate-400 text-xs leading-relaxed">
              Patients must follow test preparation instructions (such as fasting) prior to sample
              collection. Verified lab reports are released only after pathologist sign-off.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-slate-100 mb-2">3. Payments & Refunds</h2>
            <p className="text-slate-400 text-xs leading-relaxed">
              All order totals, taxes, and discounts are calculated server-side. Refunds for
              cancelled orders or eligible returns are processed to the original payment method.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};
