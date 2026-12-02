import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DealerDocument {
  id: string;
  title: string;
  subtitle: string;
  docNumber: string;
  fileName: string;
  status: 'verified' | 'submitted' | 'pending';
  updatedAt: string;
}

export interface DealerBusinessInfo {
  firmName: string;
  ownerName: string;
  email: string;
  phone: string;
  gstin: string;
  pan: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
}

interface DealerState {
  businessInfo: DealerBusinessInfo;
  documents: DealerDocument[];
  updateBusinessInfo: (info: Partial<DealerBusinessInfo>) => void;
  submitDocument: (docId: string, docNumber: string, fileName: string) => void;
}

export const useDealerStore = create<DealerState>()(
  persist(
    (set) => ({
      businessInfo: {
        firmName: 'AquaFlow Distributors Pvt. Ltd.',
        ownerName: 'Rajeshwari Enterprises',
        email: 'dealer@aquapure.com',
        phone: '+91 98200 11223',
        gstin: '29AABCU9603R1ZM',
        pan: 'AABCU9603R',
        street: 'Plot 14, Peenya Industrial Area Phase II',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560058',
      },
      documents: [
        {
          id: 'doc-gst',
          title: 'GST Registration Certificate',
          subtitle: 'Form GST REG-06',
          docNumber: '29AABCU9603R1ZM',
          fileName: 'GST_Certificate_AquaFlow.pdf',
          status: 'verified',
          updatedAt: '18 Nov 2026',
        },
        {
          id: 'doc-pan',
          title: 'Business PAN Card',
          subtitle: 'Company / Proprietor PAN',
          docNumber: 'AABCU9603R',
          fileName: 'PAN_AquaFlow.jpg',
          status: 'verified',
          updatedAt: '18 Nov 2026',
        },
        {
          id: 'doc-trade',
          title: 'Trade License / Shop Act',
          subtitle: 'Municipal Trade Permit',
          docNumber: 'BBMP-TL-2026-8841',
          fileName: 'Trade_License_2026.pdf',
          status: 'submitted',
          updatedAt: '25 Nov 2026',
        },
        {
          id: 'doc-cheque',
          title: 'Cancelled Cheque (Bank KYC)',
          subtitle: 'For wholesale credit & refunds',
          docNumber: '',
          fileName: '',
          status: 'pending',
          updatedAt: 'Not uploaded',
        },
      ],
      updateBusinessInfo: (info) =>
        set((state) => ({
          businessInfo: { ...state.businessInfo, ...info },
        })),
      submitDocument: (docId, docNumber, fileName) =>
        set((state) => ({
          documents: state.documents.map((d) =>
            d.id === docId
              ? {
                  ...d,
                  docNumber: docNumber.trim() || d.docNumber,
                  fileName: fileName.trim() || `${d.id}_uploaded.pdf`,
                  status: 'submitted',
                  updatedAt: 'Today',
                }
              : d
          ),
        })),
    }),
    {
      name: 'aquapure-dealer-data',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
