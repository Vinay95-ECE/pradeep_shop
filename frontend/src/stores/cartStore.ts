import { create } from 'zustand';
import { CartItem, Medicine } from '../types';

interface CartState {
  items: CartItem[];
  couponCode: string;
  addItem: (medicine: Medicine, quantity?: number) => void;
  removeItem: (medicineId: string) => void;
  updateQuantity: (medicineId: string, quantity: number) => void;
  setCoupon: (code: string) => void;
  clearCart: () => void;
  requiresPrescription: () => boolean;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  couponCode: '',

  addItem: (medicine, quantity = 1) => {
    const current = get().items;
    const existingIndex = current.findIndex((item) => item.medicine._id === medicine._id);
    if (existingIndex > -1) {
      const updated = [...current];
      updated[existingIndex].quantity += quantity;
      set({ items: updated });
    } else {
      set({ items: [...current, { medicine, quantity }] });
    }
  },

  removeItem: (medicineId) => {
    set({ items: get().items.filter((item) => item.medicine._id !== medicineId) });
  },

  updateQuantity: (medicineId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(medicineId);
    } else {
      set({
        items: get().items.map((item) =>
          item.medicine._id === medicineId ? { ...item, quantity } : item
        )
      });
    }
  },

  setCoupon: (code) => set({ couponCode: code }),
  clearCart: () => set({ items: [], couponCode: '' }),

  requiresPrescription: () => {
    return get().items.some((item) => item.medicine.prescriptionRequired);
  },

  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.medicine.sellingPrice * item.quantity, 0);
  }
}));
