import React from 'react';
import { ShieldCheck, Award, Lock, PhoneCall, Mail } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-cyan-600 flex items-center justify-center text-white font-bold">
                PK
              </div>
              <span className="font-extrabold text-slate-100 text-lg">PK PATHOLOGY & PHARMACY</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400 mb-4">
              Commercial-grade Pharmacy & Diagnostic Pathology platform. Verified NABL pathology reports, fast medicine delivery, and encrypted private patient records.
            </p>
            <div className="flex items-center gap-4 text-xs font-semibold text-cyan-400">
              <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4" /> NABL Accredited</span>
              <span className="flex items-center gap-1"><Award className="w-4 h-4" /> ISO 9001 Certified</span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Pharmacy Store</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/medicines" className="hover:text-cyan-400 transition-colors">Prescription Medicines</a></li>
              <li><a href="/medicines" className="hover:text-cyan-400 transition-colors">OTC & Health Supplements</a></li>
              <li><a href="/medicines" className="hover:text-cyan-400 transition-colors">Diabetic & Cardiac Care</a></li>
              <li><a href="/medicines" className="hover:text-cyan-400 transition-colors">Upload Doctor Prescription</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Pathology Lab</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/pathology" className="hover:text-cyan-400 transition-colors">Full Body Health Checkup</a></li>
              <li><a href="/pathology" className="hover:text-cyan-400 transition-colors">Complete Blood Count (CBC)</a></li>
              <li><a href="/pathology" className="hover:text-cyan-400 transition-colors">Lipid Profile & Liver Function</a></li>
              <li><a href="/pathology" className="hover:text-cyan-400 transition-colors">Thyroid & HbA1c Profile</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">24/7 Patient Support</h4>
            <p className="text-xs flex items-center gap-2 mb-2"><PhoneCall className="w-4 h-4 text-cyan-400" /> +91 98765 43210</p>
            <p className="text-xs flex items-center gap-2 mb-4"><Mail className="w-4 h-4 text-cyan-400" /> support@pkpathology.com</p>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] leading-snug">
              <span className="font-semibold text-slate-300 flex items-center gap-1 mb-1">
                <Lock className="w-3 h-3 text-emerald-400" /> 100% Private S3 Security
              </span>
              Medical reports & doctor prescriptions are stored exclusively in private S3 object storage with pre-signed URLs.
            </div>
          </div>
        </div>

        <div className="border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} PK Pathology & Pharmacy Platform. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="/about" className="hover:text-slate-400">About</a>
            <a href="/contact" className="hover:text-slate-400">Contact</a>
            <a href="/faq" className="hover:text-slate-400">FAQ</a>
            <a href="/privacy-policy" className="hover:text-slate-400">Privacy Policy</a>
            <a href="/terms" className="hover:text-slate-400">Terms & Conditions</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
