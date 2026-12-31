import React from 'react';
import { PathologyTest } from '../../types';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Clock, TestTube, CheckCircle, Trash2, Shield } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

interface TestCardProps {
  test: PathologyTest;
  onBook: (test: PathologyTest) => void;
  onDelete?: (test: PathologyTest) => void;
}

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN', 'PATHOLOGIST', 'PHARMACIST', 'STAFF'];

export const TestCard: React.FC<TestCardProps> = ({ test, onBook, onDelete }) => {
  const { user } = useAuthStore();
  const isStaff = Boolean(user && STAFF_ROLES.includes(user.role));
  const canDelete = Boolean(user && ['SUPER_ADMIN', 'ADMIN', 'PATHOLOGIST'].includes(user.role) && onDelete);
  return (
    <Card className="flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-2">
          <Badge variant="purple">{test.category?.name || 'Pathology Test'}</Badge>
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-cyan-400" /> {test.turnaroundTime}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-100 mb-1">{test.testName}</h3>
        <p className="text-xs text-slate-400 mb-4 flex items-center gap-1">
          <TestTube className="w-3.5 h-3.5 text-emerald-400" /> Sample: {test.sampleType}
        </p>

        {test.preparationInstructions && (
          <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/50 mb-4 text-[11px] text-slate-300">
            <span className="font-bold text-cyan-400 block mb-0.5">Preparation:</span>
            {test.preparationInstructions}
          </div>
        )}

        <div className="mb-4">
          <span className="text-xs font-bold text-slate-400 block mb-1">Includes {test.parameters?.length || 0} Parameters:</span>
          <div className="flex flex-wrap gap-1">
            {test.parameters?.slice(0, 4).map((p, idx) => (
              <span key={idx} className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-medium text-slate-300">
                {p.name}
              </span>
            ))}
            {test.parameters?.length > 4 && (
              <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-cyan-400">
                +{test.parameters.length - 4} more
              </span>
            )}
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-baseline gap-2 mb-4 pt-3 border-t border-slate-800">
          <span className="text-2xl font-extrabold text-white">
            ₹{test.discountedPrice || test.price}
          </span>
          {test.discountedPrice && test.discountedPrice < test.price && (
            <span className="text-xs text-slate-500 line-through">₹{test.price}</span>
          )}
        </div>

        {isStaff ? (
          <div className="space-y-2">
            <div className="w-full py-2 px-3 rounded-lg bg-slate-800/80 border border-slate-700 text-xs text-slate-400 font-semibold flex items-center justify-center gap-2">
              <Shield className="w-3.5 h-3.5 text-cyan-400" /> Admin / Staff View (Booking Disabled)
            </div>
            {canDelete && (
              <Button variant="danger" className="w-full" size="sm" onClick={() => onDelete!(test)}>
                <Trash2 className="w-4 h-4 mr-2" /> Delete Test
              </Button>
            )}
          </div>
        ) : (
          <Button variant="secondary" className="w-full" onClick={() => onBook(test)}>
            <CheckCircle className="w-4 h-4 mr-2" /> Book Diagnostic Test
          </Button>
        )}
      </div>
    </Card>
  );
};
