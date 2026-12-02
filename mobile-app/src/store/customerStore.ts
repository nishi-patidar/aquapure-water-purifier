import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SavedAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  label: 'Home' | 'Work' | 'Other';
}

export interface WalletTransaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: 'credit' | 'debit';
}

interface CustomerState {
  wishlistIds: string[];
  walletBalance: number;
  walletTransactions: WalletTransaction[];
  savedAddress: SavedAddress;
  toggleWishlist: (productId: string) => boolean;
  isWishlisted: (productId: string) => boolean;
  addWalletMoney: (amount: number) => void;
  updateAddress: (address: SavedAddress) => void;
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set, get) => ({
      wishlistIds: ['ro-001', 'ro-005'],
      walletBalance: 2500,
      walletTransactions: [
        {
          id: 'tx-1',
          title: 'Welcome Atelier Bonus',
          date: '28 Nov 2026',
          amount: 1500,
          type: 'credit',
        },
        {
          id: 'tx-2',
          title: 'Cashback - Sediment Filter Order',
          date: '15 Nov 2026',
          amount: 1000,
          type: 'credit',
        },
      ],
      savedAddress: {
        fullName: 'Aarav Sharma',
        phone: '+91 98765 43210',
        street: '402, Emerald Crest, Indiranagar 100ft Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038',
        label: 'Home',
      },
      toggleWishlist: (productId: string) => {
        const current = get().wishlistIds;
        const exists = current.includes(productId);
        const next = exists
          ? current.filter((id) => id !== productId)
          : [...current, productId];
        set({ wishlistIds: next });
        return !exists;
      },
      isWishlisted: (productId: string) => get().wishlistIds.includes(productId),
      addWalletMoney: (amount: number) => {
        const tx: WalletTransaction = {
          id: `tx-${Date.now()}`,
          title: 'Wallet Top-up via UPI',
          date: 'Today',
          amount,
          type: 'credit',
        };
        set((state) => ({
          walletBalance: state.walletBalance + amount,
          walletTransactions: [tx, ...state.walletTransactions],
        }));
      },
      updateAddress: (address: SavedAddress) => set({ savedAddress: address }),
    }),
    {
      name: 'aquapure-customer-data',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
