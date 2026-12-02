'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { Search, Package, Sparkles, Edit2 } from 'lucide-react';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import Modal from '@/components/Modal';
import { TableSkeleton } from '@/components/LoadingSpinner';
import { formatCurrency } from '@/lib/utils';
import { Product } from '@/types';

const SEED_PRODUCTS = [
  {
    name: 'Kent Grand Star RO+UV+UF Water Purifier',
    category: 'RO Purifier',
    description: 'Wall-mounted water purifier with in-tank UV disinfection and digital display of purity.',
    retailPrice: 19500,
    dealerPrice: 14040,
    stock: 45,
    featured: true,
    image: '/products/kent-grand-star.jpg',
  },
  {
    name: 'Aquaguard Delight NXT RO+UV',
    category: 'RO Purifier',
    description: 'Dual purification with Taste Adjuster technology, suitable for borewell water.',
    retailPrice: 14999,
    dealerPrice: 10799,
    stock: 38,
    featured: true,
    image: '/products/aquaguard-delight.jpg',
  },
  {
    name: 'AO Smith Z9 Green RO Purifier',
    category: 'RO Purifier',
    description: '100% RO with 8-stage purification and hot water at the press of a button.',
    retailPrice: 24500,
    dealerPrice: 17640,
    stock: 20,
    featured: true,
    image: '/products/aosmith-z9.jpg',
  },
  {
    name: 'Livpure Bolt+ Copper Water Purifier',
    category: 'RO Purifier',
    description: 'Infuses goodness of copper with 7-stage advanced purification system.',
    retailPrice: 13499,
    dealerPrice: 9719,
    stock: 50,
    featured: false,
    image: '/products/livpure-bolt.jpg',
  },
  {
    name: 'Voltas Minimagic Pure Hot & Cold Dispenser',
    category: 'Water Dispenser',
    description: 'Heavy duty cooling cabinet and hot water dispenser for office and home.',
    retailPrice: 11200,
    dealerPrice: 8064,
    stock: 15,
    featured: true,
    image: '/products/voltas-dispenser.jpg',
  },
  {
    name: 'Blue Star BWD3FMCGA Bottom Loading Dispenser',
    category: 'Water Dispenser',
    description: 'Bottom load convenience, 3 temperature faucets (hot, normal, cold).',
    retailPrice: 16500,
    dealerPrice: 11880,
    stock: 12,
    featured: false,
    image: '/products/floor-standing-dispenser.jpg',
  },
  {
    name: 'Kirloskar Star Booster Pump 0.5 HP',
    category: 'Pump',
    description: 'High pressure booster pump for consistent water pressure in domestic lines.',
    retailPrice: 4800,
    dealerPrice: 3456,
    stock: 60,
    featured: false,
    image: '/products/kirloskar-water-pump.jpg',
  },
  {
    name: 'Grundfos CM Booster Pump 1 HP',
    category: 'Pump',
    description: 'Silent operation domestic pressure boosting system with built-in pressure tank.',
    retailPrice: 15400,
    dealerPrice: 11088,
    stock: 18,
    featured: true,
    image: '/products/kirloskar-water-pump.jpg',
  },
  {
    name: 'Kent Genuine 100 GPD RO Membrane',
    category: 'Filter & Cartridge',
    description: 'High rejection TFC reverse osmosis membrane cartridge for high TDS water.',
    retailPrice: 2200,
    dealerPrice: 1584,
    stock: 150,
    featured: true,
    image: '/products/kent-ro-membrane.jpg',
  },
  {
    name: 'PP Spun Sediment Cartridge 5 Micron (Pack of 4)',
    category: 'Filter & Cartridge',
    description: 'Polypropylene spun filter removes sand, dirt, silt and rust particles.',
    retailPrice: 650,
    dealerPrice: 468,
    stock: 300,
    featured: false,
    image: '/products/sediment-filter-10inch.jpg',
  },
  {
    name: 'Digital TDS Meter with Temperature Display',
    category: 'Accessory',
    description: 'High accuracy handheld meter to test water purity levels from 0-9990 ppm.',
    retailPrice: 499,
    dealerPrice: 359,
    stock: 200,
    featured: false,
    image: '/products/digital-tds-meter.jpg',
  },
];

const DEMO_PRODUCTS: Product[] = SEED_PRODUCTS.map((p, idx) => ({
  ...p,
  id: `demo_prod_${idx + 1}`,
  createdAt: new Date(),
  updatedAt: new Date(),
}));

const CATEGORIES = [
  { label: 'All', value: 'all' },
  { label: 'RO Purifiers', value: 'RO Purifier' },
  { label: 'Dispensers', value: 'Water Dispenser' },
  { label: 'Pumps', value: 'Pump' },
  { label: 'Filters', value: 'Filter & Cartridge' },
  { label: 'Accessories', value: 'Accessory' },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [seeding, setSeeding] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState({ retailPrice: 0, dealerPrice: 0, stock: 0 });

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setProducts(DEMO_PRODUCTS);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        if (snapshot.empty) {
          setProducts(DEMO_PRODUCTS);
        } else {
          const list: Product[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data(),
          })) as Product[];
          setProducts(list);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching products:', err);
        setProducts(DEMO_PRODUCTS);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleSeed = async () => {
    if (!isFirebaseConfigured) {
      setProducts(DEMO_PRODUCTS);
      return;
    }
    if (!confirm('This will seed initial water purifier products into Firestore. Continue?')) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      SEED_PRODUCTS.forEach((p) => {
        const docRef = doc(collection(db, 'products'));
        batch.set(docRef, {
          ...p,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      alert('Seeded products into Firestore successfully!');
    } catch (err: any) {
      alert(`Seed failed: ${err.message}`);
    } finally {
      setSeeding(false);
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    if (!isFirebaseConfigured || product.id.startsWith('demo_')) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, featured: !p.featured } : p
        )
      );
      return;
    }

    try {
      await updateDoc(doc(db, 'products', product.id), {
        featured: !product.featured,
        updatedAt: serverTimestamp(),
      });
    } catch {
      alert('Failed to update featured flag');
    }
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;

    if (!isFirebaseConfigured || editingProduct.id.startsWith('demo_')) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? {
                ...p,
                retailPrice: Number(editForm.retailPrice),
                dealerPrice: Number(editForm.dealerPrice),
                stock: Number(editForm.stock),
              }
            : p
        )
      );
      setEditingProduct(null);
      return;
    }

    try {
      await updateDoc(doc(db, 'products', editingProduct.id), {
        retailPrice: Number(editForm.retailPrice),
        dealerPrice: Number(editForm.dealerPrice),
        stock: Number(editForm.stock),
        updatedAt: serverTimestamp(),
      });
      setEditingProduct(null);
    } catch {
      alert('Failed to update product details');
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
      const matchesSearch =
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.category?.toLowerCase().includes(search.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [products, categoryFilter, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0A192F] tracking-tight">
            Product Catalog
          </h1>
          <p className="text-[15px] text-slate-500 mt-1">
            Manage inventory, retail pricing, and wholesale dealer rates
          </p>
        </div>
        {isFirebaseConfigured && (
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0A192F] hover:bg-[#102A43] text-[#FAF9F6] rounded-xl text-sm font-semibold transition-colors shadow-sm disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {seeding ? 'Seeding Firestore...' : 'Seed Sample Products'}
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF8F5] p-1 border border-[#E6E2DA] overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategoryFilter(cat.value)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                categoryFilter === cat.value
                  ? 'bg-[#0A192F] text-[#FAF9F6] shadow-sm'
                  : 'text-slate-600 hover:text-[#0A192F]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search products or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F5] border border-[#E6E2DA] rounded-xl text-[15px] text-[#0A192F] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A192F]/15 focus:border-[#0A192F] transition-colors"
          />
        </div>
      </div>

      {/* Products Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card p-14 text-center">
          <Package className="mx-auto h-12 w-12 text-slate-300 mb-3" />
          <p className="text-base font-semibold text-[#0A192F]">No matching products</p>
          <p className="text-sm text-slate-400 mt-1">
            Try clearing your search or selecting another category.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E6E2DA] shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[15px] text-slate-600">
              <thead className="bg-[#FAF8F5] text-xs uppercase tracking-wider text-slate-500 font-semibold border-b border-[#E6E2DA]">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Retail Price</th>
                  <th className="px-6 py-4">Dealer Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2DA]/60">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-xl overflow-hidden bg-[#FAF8F5] border border-[#E6E2DA] flex-shrink-0 flex items-center justify-center">
                          <img
                            src={p.image || 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=100'}
                            alt={p.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0A192F] leading-snug">
                            {p.name}
                          </div>
                          <div className="text-xs text-slate-500 max-w-md truncate mt-0.5">
                            {p.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#FAF8F5] border border-[#E6E2DA] text-[#0A192F] whitespace-nowrap">
                        {p.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-[#0A192F]">
                      {formatCurrency(p.retailPrice)}
                    </td>
                    <td className="px-6 py-4 font-semibold text-emerald-700">
                      {formatCurrency(p.dealerPrice)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-sm font-semibold ${
                          p.stock > 20
                            ? 'text-emerald-700'
                            : p.stock > 0
                            ? 'text-amber-600'
                            : 'text-rose-600'
                        }`}
                      >
                        {p.stock} units
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleFeatured(p)}
                        className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${
                          p.featured
                            ? 'bg-amber-50 text-amber-700 border border-amber-200/80'
                            : 'bg-[#FAF8F5] text-slate-500 border border-[#E6E2DA] hover:text-[#0A192F]'
                        }`}
                      >
                        {p.featured ? '★ Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setEditForm({
                            retailPrice: p.retailPrice,
                            dealerPrice: p.dealerPrice,
                            stock: p.stock,
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0A192F] bg-[#FAF8F5] border border-[#E6E2DA] hover:bg-[#0A192F] hover:text-[#FAF9F6] rounded-lg transition-colors"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingProduct && (
        <Modal
          isOpen={!!editingProduct}
          onClose={() => setEditingProduct(null)}
          title={`Edit ${editingProduct.name}`}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Retail Price (₹)
              </label>
              <input
                type="number"
                value={editForm.retailPrice}
                onChange={(e) => setEditForm({ ...editForm, retailPrice: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E6E2DA] rounded-xl text-[15px] text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#0A192F]/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Dealer Wholesale Price (₹)
              </label>
              <input
                type="number"
                value={editForm.dealerPrice}
                onChange={(e) => setEditForm({ ...editForm, dealerPrice: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E6E2DA] rounded-xl text-[15px] text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#0A192F]/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                Stock Quantity
              </label>
              <input
                type="number"
                value={editForm.stock}
                onChange={(e) => setEditForm({ ...editForm, stock: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E6E2DA] rounded-xl text-[15px] text-[#0A192F] focus:outline-none focus:ring-2 focus:ring-[#0A192F]/15"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 border border-[#E6E2DA] text-slate-600 rounded-xl text-sm font-medium hover:bg-[#FAF8F5]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 bg-[#0A192F] hover:bg-[#102A43] text-[#FAF9F6] rounded-xl text-sm font-semibold"
              >
                Save Changes
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
