import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { PathologyTest } from '../../types';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { axiosClient } from '../../api/axiosClient';
import { useAuthStore } from '../../stores/authStore';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  test: PathologyTest | null;
  onSuccess?: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  test,
  onSuccess
}) => {
  const { isAuthenticated, user } = useAuthStore();
  const [bookingDate, setBookingDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('08:00 AM - 09:00 AM');
  const [isBooking, setIsBooking] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!test) return null;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please sign in to book pathology tests');
      return;
    }

    setIsBooking(true);
    try {
      const res = await axiosClient.post('/pathology/book', {
        tests: [test._id],
        bookingDate,
        timeSlot
      });

      const booking = res.data.data;

      // Initiate payment
      await axiosClient.post('/payments/initiate', {
        bookingId: booking._id,
        amount: booking.totalAmount,
        provider: 'COD'
      });

      setIsSuccess(true);
      if (onSuccess) onSuccess();
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1500);
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Error booking appointment');
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Book Appointment: ${test.testName}`}>
      {isSuccess ? (
        <div className="text-center py-8">
          <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto mb-3 animate-bounce" />
          <h4 className="text-lg font-bold text-slate-100">Lab Test Booked Successfully!</h4>
          <p className="text-xs text-slate-400 mt-1">
            Our phlebotomist will arrive for sample collection on your selected date and time.
          </p>
        </div>
      ) : (
        <form onSubmit={handleBook} className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 flex justify-between items-center">
            <div>
              <h4 className="text-sm font-bold text-slate-100">{test.testName}</h4>
              <p className="text-xs text-slate-400">Sample: {test.sampleType} | Report in {test.turnaroundTime}</p>
            </div>
            <span className="text-lg font-extrabold text-cyan-400">₹{test.discountedPrice || test.price}</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Preferred Collection Date</label>
            <input
              type="date"
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Preferred Time Slot</label>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm bg-slate-900"
            >
              <option value="07:00 AM - 08:00 AM">07:00 AM - 08:00 AM (Fasting Sample)</option>
              <option value="08:00 AM - 09:00 AM">08:00 AM - 09:00 AM</option>
              <option value="09:00 AM - 10:00 AM">09:00 AM - 10:00 AM</option>
              <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
              <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="secondary" type="submit" isLoading={isBooking}>
              Confirm Booking (COD)
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
