import React from 'react';
import { Medicine } from '../../types';
import { useCartStore } from '../../stores/cartStore';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ShoppingBag, FileText, CheckCircle2 } from 'lucide-react';

interface MedicineCardProps {
  medicine: Medicine;
  onUploadPrescription?: () => void;
}

export const MedicineCard: React.FC<MedicineCardProps> = ({ medicine, onUploadPrescription }) => {
  const { addItem, items } = useCartStore();
  const inCart = items.some((item) => item.medicine._id === medicine._id);

  const imageUrl =
    medicine.images?.[0]?.secureUrl ||
    'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80';

  const isOutOfStock = medicine.stock <= 0;

  return (
    <Card className="flex flex-col h-full overflow-hidden group">
      {/* Image container */}
      <div className="relative h-44 -mx-6 -mt-6 mb-4 overflow-hidden bg-slate-800">
        <img
          src={imageUrl}
          alt={medicine.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {medicine.prescriptionRequired && (
          <div className="absolute top-3 left-3">
            <Badge variant="warning">
              <FileText className="w-3 h-3 mr-1" /> Rx Required
            </Badge>
          </div>
        )}
        <div className="absolute top-3 right-3">
          {isOutOfStock ? (
            <Badge variant="danger">Out of Stock</Badge>
          ) : (
            <Badge variant="success">In Stock ({medicine.stock})</Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest block mb-1">
            {medicine.category?.name || 'Pharmacy Item'}
          </span>
          <h3 className="text-base font-bold text-slate-100 group-hover:text-cyan-400 transition-colors line-clamp-1">
            {medicine.name}
          </h3>
          <p className="text-xs text-slate-400 mb-3 italic line-clamp-1">
            {medicine.genericName} • {medicine.dosageForm} ({medicine.strength})
          </p>
        </div>

        {/* Pricing & Add to Cart */}
        <div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-xl font-extrabold text-white">₹{medicine.sellingPrice}</span>
            {medicine.MRP > medicine.sellingPrice && (
              <span className="text-xs text-slate-500 line-through">₹{medicine.MRP}</span>
            )}
            <span className="text-[10px] font-semibold text-emerald-400 ml-auto">
              GST {medicine.taxPercent}%
            </span>
          </div>

          <div className="flex gap-2">
            <Button
              variant={inCart ? 'glass' : 'primary'}
              size="sm"
              className="w-full"
              disabled={isOutOfStock}
              onClick={() => addItem(medicine)}
            >
              {inCart ? (
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Added to Cart
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <ShoppingBag className="w-4 h-4" /> Add to Cart
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
