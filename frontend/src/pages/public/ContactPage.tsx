import React, { useState } from 'react';
import { Navbar } from '../../components/common/Navbar';
import { Footer } from '../../components/common/Footer';
import { Button } from '../../components/ui/Button';
import { PhoneCall, Mail, MapPin, Clock, CheckCircle2 } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Contact Us</span>
          <h1 className="text-4xl font-extrabold mt-2 mb-3">24/7 Patient & Partner Support</h1>
          <p className="text-slate-400 text-sm">
            Reach out for home sample collection, prescription verification assistance, or corporate lab partnerships.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-4">
              <PhoneCall className="w-5 h-5 text-cyan-400 mt-0.5" />
              <div>
                <h2 className="font-bold text-sm">Helpline & Home Collection</h2>
                <p className="text-xs text-slate-400 mt-1">+91 98765 43210</p>
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-4">
              <Mail className="w-5 h-5 text-cyan-400 mt-0.5" />
              <div>
                <h2 className="font-bold text-sm">Email Support</h2>
                <p className="text-xs text-slate-400 mt-1">support@pkpathology.com</p>
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-4">
              <MapPin className="w-5 h-5 text-cyan-400 mt-0.5" />
              <div>
                <h2 className="font-bold text-sm">Central Diagnostic Hub</h2>
                <p className="text-xs text-slate-400 mt-1">
                  PK Medical Complex, Sector 18, New Delhi, India
                </p>
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-4">
              <Clock className="w-5 h-5 text-cyan-400 mt-0.5" />
              <div>
                <h2 className="font-bold text-sm">Operating Hours</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Pharmacy: 24/7 | Sample Collection: 6:00 AM – 10:00 PM Daily
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800">
            {submitted ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                <h2 className="text-lg font-bold mb-1">Inquiry Received</h2>
                <p className="text-xs text-slate-400">
                  Our clinical support desk will respond to you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                  <input
                    required
                    type="text"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:border-cyan-500 outline-none"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email or Phone</label>
                  <input
                    required
                    type="text"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:border-cyan-500 outline-none"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Message</label>
                  <textarea
                    required
                    rows={4}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:border-cyan-500 outline-none"
                    placeholder="How can we help you?"
                  />
                </div>
                <Button type="submit" variant="primary" className="w-full">
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
