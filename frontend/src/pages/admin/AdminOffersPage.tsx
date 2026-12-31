import React, { useState, useEffect } from 'react';
import { Sidebar } from '../../components/common/Sidebar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { axiosClient } from '../../api/axiosClient';
import { Megaphone, Plus, Ticket, Sparkles } from 'lucide-react';

export const AdminOffersPage: React.FC = () => {
  const [offers, setOffers] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);

  const [isAddOfferOpen, setIsAddOfferOpen] = useState(false);
  const [isAddCouponOpen, setIsAddCouponOpen] = useState(false);

  const [newOffer, setNewOffer] = useState({
    title: 'Monsoon Special Health Offer',
    description: '20% OFF on all full body diagnostic packages',
    couponCode: 'MONSOON20',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    minimumOrderValue: 500,
    startDate: '2026-09-01',
    endDate: '2026-10-31',
    status: 'ACTIVE'
  });

  const [newCoupon, setNewCoupon] = useState({
    code: 'PKHEALTH20',
    discountType: 'FLAT',
    discountValue: 100,
    minimumOrderValue: 499,
    startDate: '2026-09-01',
    endDate: '2026-12-31',
    status: 'ACTIVE'
  });

  useEffect(() => {
    fetchMarketingData();
  }, []);

  const fetchMarketingData = async () => {
    try {
      const [oRes, cRes] = await Promise.all([
        axiosClient.get('/offers'),
        axiosClient.get('/coupons')
      ]);
      setOffers(oRes.data.data || []);
      setCoupons(cRes.data.data || []);
    } catch (err) {
      // ignore
    }
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axiosClient.post('/offers', newOffer);
      setIsAddOfferOpen(false);
      fetchMarketingData();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error creating offer');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axiosClient.post('/coupons', newCoupon);
      setIsAddCouponOpen(false);
      fetchMarketingData();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error creating coupon');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block">Marketing Engine</span>
            <h1 className="text-3xl font-extrabold text-slate-100">Offers, Coupons & Campaign Builder</h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setIsAddCouponOpen(true)}>
              <Ticket className="w-4 h-4 mr-2" /> Add Coupon
            </Button>
            <Button variant="primary" onClick={() => setIsAddOfferOpen(true)}>
              <Plus className="w-4 h-4 mr-2" /> Create Campaign Offer
            </Button>
          </div>
        </div>

        {/* Campaign Offers */}
        <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-cyan-400" /> Active & Scheduled Offers ({offers.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {offers.map((off) => (
            <Card key={off._id} className="flex justify-between items-center">
              <div>
                <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-[10px] font-bold uppercase mb-2 inline-block">
                  Code: {off.couponCode || 'PROMO'}
                </span>
                <h4 className="text-base font-bold text-slate-100">{off.title}</h4>
                <p className="text-xs text-slate-400">{off.description}</p>
                <p className="text-[11px] text-slate-500 mt-2">
                  Valid: {new Date(off.startDate).toLocaleDateString()} to {new Date(off.endDate).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-cyan-400">{off.discountValue}% OFF</span>
                <div className="mt-2">
                  <Badge variant={off.status === 'ACTIVE' ? 'success' : 'gray'}>{off.status}</Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Coupons Table */}
        <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
          <Ticket className="w-5 h-5 text-emerald-400" /> Active Coupon Codes ({coupons.length})
        </h3>
        <Card hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Coupon Code</th>
                  <th className="p-3">Discount Value</th>
                  <th className="p-3">Min Order Requirement</th>
                  <th className="p-3">Expiry Date</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {coupons.map((c) => (
                  <tr key={c._id}>
                    <td className="p-3 font-bold text-cyan-400 font-mono text-sm">{c.code}</td>
                    <td className="p-3 font-bold text-slate-200">
                      {c.discountType === 'PERCENTAGE' ? `${c.discountValue}%` : `₹${c.discountValue} FLAT`}
                    </td>
                    <td className="p-3 text-slate-400">₹{c.minimumOrderValue}</td>
                    <td className="p-3 text-slate-400">{new Date(c.endDate).toLocaleDateString()}</td>
                    <td className="p-3">
                      <Badge variant={c.status === 'ACTIVE' ? 'success' : 'gray'}>{c.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Add Offer Modal */}
        <Modal isOpen={isAddOfferOpen} onClose={() => setIsAddOfferOpen(false)} title="Create Marketing Campaign Offer">
          <form onSubmit={handleCreateOffer} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Campaign Title</label>
              <input
                type="text"
                value={newOffer.title}
                onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Coupon Code</label>
              <input
                type="text"
                value={newOffer.couponCode}
                onChange={(e) => setNewOffer({ ...newOffer, couponCode: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs uppercase font-mono"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Discount Value (% or ₹)</label>
                <input
                  type="number"
                  value={newOffer.discountValue}
                  onChange={(e) => setNewOffer({ ...newOffer, discountValue: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Min Cart Value (₹)</label>
                <input
                  type="number"
                  value={newOffer.minimumOrderValue}
                  onChange={(e) => setNewOffer({ ...newOffer, minimumOrderValue: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setIsAddOfferOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Create Offer Campaign
              </Button>
            </div>
          </form>
        </Modal>

        {/* Add Coupon Modal */}
        <Modal isOpen={isAddCouponOpen} onClose={() => setIsAddCouponOpen(false)} title="Create Discount Coupon">
          <form onSubmit={handleCreateCoupon} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Coupon Code</label>
              <input
                type="text"
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs uppercase font-mono"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Discount Value (₹)</label>
                <input
                  type="number"
                  value={newCoupon.discountValue}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Min Order Value (₹)</label>
                <input
                  type="number"
                  value={newCoupon.minimumOrderValue}
                  onChange={(e) => setNewCoupon({ ...newCoupon, minimumOrderValue: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl glass-input text-xs"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setIsAddCouponOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Add Coupon
              </Button>
            </div>
          </form>
        </Modal>
      </main>
    </div>
  );
};
