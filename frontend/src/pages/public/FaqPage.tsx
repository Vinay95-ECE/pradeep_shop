import React, { useState } from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'How do I upload a prescription for restricted medicines?',
    a: 'You can upload a clear image or PDF of your doctor’s prescription during checkout or from your Patient Dashboard. Our licensed pharmacists review and approve it before dispatch.'
  },
  {
    q: 'How long does it take to receive pathology lab reports?',
    a: 'Routine tests such as CBC, Blood Sugar, and Lipid Profile are typically released within 6–12 hours after sample collection. You receive a real-time notification and can download the verified PDF.'
  },
  {
    q: 'Are my medical reports and prescriptions stored securely?',
    a: 'Yes. All private medical documents are stored in encrypted private S3 object storage and accessed only via short-lived pre-signed URLs.'
  },
  {
    q: 'Can I book home sample collection?',
    a: 'Yes. When booking a pathology test on the Pathology Tests page, select your preferred date and time slot for doorstep phlebotomist collection.'
  },
  {
    q: 'What payment methods are supported?',
    a: 'We support online payments via Razorpay and Stripe as well as Cash on Delivery (COD) for eligible orders.'
  }
];

export const FaqPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="text-center mb-12">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Help Center</span>
          <h1 className="text-4xl font-extrabold mt-2 mb-3">Frequently Asked Questions</h1>
          <p className="text-slate-400 text-sm">
            Answers to common questions about pharmacy orders, prescriptions, and diagnostic bookings.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className="rounded-2xl bg-slate-900/70 border border-slate-800 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left font-bold text-sm hover:bg-slate-800/40"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-cyan-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-xs text-slate-400 leading-relaxed border-t border-slate-800/60 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
};
