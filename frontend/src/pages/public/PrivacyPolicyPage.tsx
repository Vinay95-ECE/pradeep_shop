import React from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-extrabold mb-6">Privacy Policy</h1>
        <div className="space-y-5 text-sm text-slate-300 leading-relaxed">
          <p>
            PK Pathology & Pharmacy respects patient confidentiality and protects all personal,
            diagnostic, and prescription information in accordance with applicable healthcare data
            protection standards.
          </p>
          <section>
            <h2 className="text-lg font-bold text-slate-100 mb-2">1. Information We Collect</h2>
            <p className="text-slate-400 text-xs leading-relaxed">
              We collect patient profile details, contact information, uploaded prescriptions,
              diagnostic sample records, and order history solely to fulfill pharmacy and pathology
              services.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-slate-100 mb-2">2. Storage & Encryption</h2>
            <p className="text-slate-400 text-xs leading-relaxed">
              Authentication tokens are stored in HttpOnly cookies, passwords are hashed using
              Argon2id/bcrypt, and private medical files are stored in private S3 object storage
              with signed, time-limited access URLs.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-slate-100 mb-2">3. Audit & Access Controls</h2>
            <p className="text-slate-400 text-xs leading-relaxed">
              Access to patient records is strictly role-based and logged in an immutable audit trail.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};
