'use client';

import React, { useState, useMemo } from 'react';
import { Product } from '@/lib/types';
import { Package, ShoppingBag, TrendingUp, RotateCcw, Pencil, Trash2, Image as ImageIcon, Plus } from 'lucide-react';
import AdminProductModal from './AdminProductModal';

interface AdminProductsTabProps {
  products: Product[];
  onStockDelta: (id: string, delta: number) => void;
  onSaveProduct: (productData: Partial<Product>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  searchQuery: string;
}

export default function AdminProductsTab({
  products,
  onStockDelta,
  onSaveProduct,
  onDeleteProduct,
  searchQuery,
}: AdminProductsTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low_stock' | 'in_stock'>('all');
  const [sortBy, setSortBy] = useState<'velocity' | 'price_asc' | 'price_desc' | 'stock'>('velocity');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search text matching
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = p.name?.toLowerCase().includes(q);
          const matchMl = p.nameMl?.toLowerCase().includes(q);
          const matchCat = p.category?.toLowerCase().includes(q);
          const matchTag = Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(q));
          if (!matchName && !matchMl && !matchCat && !matchTag) return false;
        }

        // Category filter
        if (selectedCategory !== 'all' && p.category?.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }

        // Stock filter
        if (stockFilter === 'low_stock' && (p.stock || 0) > 20) return false;
        if (stockFilter === 'in_stock' && (p.stock || 0) <= 0) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return (a.price || 0) - (b.price || 0);
        if (sortBy === 'price_desc') return (b.price || 0) - (a.price || 0);
        if (sortBy === 'stock') return (a.stock || 0) - (b.stock || 0);
        return (b.stock || 0) - (a.stock || 0); // default velocity / stock proxy
      });
  }, [products, searchQuery, selectedCategory, stockFilter, sortBy]);

  const lowStockCount = products.filter((p) => (p.stock || 0) <= 20).length;

  return (
    <div className="space-y-6">
      {/* 4 Stat Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#ede0d9] shadow-xs">
          <div className="flex items-center justify-between text-[#1A1410]/70 text-xs font-semibold mb-1">
            <span>Total Products</span>
            <Package className="w-4 h-4 text-[#1f5c3a]" />
          </div>
          <div className="text-2xl font-['Bricolage_Grotesque'] font-bold text-[#1A1410]">
            {products.length}
          </div>
          <span className="text-[11px] text-[#1f5c3a] font-bold">Live in Catalog</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#ede0d9] shadow-xs">
          <div className="flex items-center justify-between text-[#1A1410]/70 text-xs font-semibold mb-1">
            <span>Products Sold</span>
            <ShoppingBag className="w-4 h-4 text-[#1f5c3a]" />
          </div>
          <div className="text-2xl font-['Bricolage_Grotesque'] font-bold text-[#1f5c3a]">
            239
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">Total Units Dispatched</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#ede0d9] shadow-xs">
          <div className="flex items-center justify-between text-[#1A1410]/70 text-xs font-semibold mb-1">
            <span>Sales Rate</span>
            <TrendingUp className="w-4 h-4 text-[#F4A62A]" />
          </div>
          <div className="text-2xl font-['Bricolage_Grotesque'] font-bold text-[#1f5c3a]">
            68.4%
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">Sell-Through Ratio</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#ede0d9] shadow-xs">
          <div className="flex items-center justify-between text-[#1A1410]/70 text-xs font-semibold mb-1">
            <span>Return Rate</span>
            <RotateCcw className="w-4 h-4 text-[#B03A1E]" />
          </div>
          <div className="text-2xl font-['Bricolage_Grotesque'] font-bold text-[#1A1410]">
            3.1%
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">Low Return Volume</span>
        </div>
      </div>

      {/* Filter & Action Bar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#F6F2E9] border border-[#ede0d9] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {[
              { id: 'all', label: 'All Items' },
              { id: 'kitchen', label: 'Kitchen & Dining' },
              { id: 'tech', label: 'Mobile & Tech' },
              { id: 'kids', label: 'Toys & Quirks' },
              { id: 'home', label: 'Home Living' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-['DM_Sans'] font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-[#1f5c3a] text-[#F6F2E9] shadow-[1px_1px_0px_#1A1410]'
                    : 'bg-[#F6F2E9] text-[#404942] hover:bg-[#ede0d9]'
                }`}
              >
                {cat.label}
              </button>
            ))}

            <button
              onClick={() => setStockFilter(stockFilter === 'low_stock' ? 'all' : 'low_stock')}
              className={`px-3 py-1.5 rounded-full text-xs font-['DM_Sans'] font-bold whitespace-nowrap transition-all ${
                stockFilter === 'low_stock'
                  ? 'bg-[#B03A1E] text-[#F6F2E9]'
                  : 'bg-[#ffdad6] text-[#B03A1E] hover:bg-[#ffb4ab]'
              }`}
            >
              ⚠️ Low Stock ({lowStockCount})
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#F6F2E9] border border-[#c0c9bf] rounded-full px-3 py-1.5 text-xs font-['DM_Sans'] text-[#1A1410] focus:outline-none"
            >
              <option value="velocity">Sort: Highest Velocity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="stock">Stock Level</option>
            </select>

            <button
              onClick={() => {
                setEditingProduct(null);
                setModalOpen(true);
              }}
              className="px-4 py-2 rounded-full bg-[#1F5C3A] hover:bg-[#14462b] text-[#F6F2E9] text-xs font-['Bricolage_Grotesque'] font-bold border-2 border-[#1A1410] shadow-[2.5px_2.5px_0px_#1A1410] active:translate-x-[1px] active:translate-y-[1px] transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5] text-[#F4A62A]" />
              <span>Add New Product</span>
            </button>
          </div>
        </div>

        {/* Mobile Card List (Zero Horizontal Scroll) */}
        <div className="md:hidden space-y-2.5">
          {filteredProducts.map((p) => {
            const costMock = (p as any).costPrice || Math.round((p.price || 999) * 0.45);
            const marginAmount = (p.price || 0) - costMock;
            const marginPct = p.price > 0 ? Math.round((marginAmount / p.price) * 100) : 0;

            return (
              <div
                key={p.id}
                className="rounded-2xl border border-[#ede0d9] bg-[#F6F2E9] p-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className="w-12 h-12 rounded-xl border border-[#ede0d9] overflow-hidden shrink-0 flex items-center justify-center p-1"
                    style={{
                      backgroundColor:
                        p.tileColor && p.tileColor.startsWith('#') ? p.tileColor : '#F6F2E9',
                    }}
                  >
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-[#1A1410]/70" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-sm text-[#1A1410] truncate">{p.name}</h4>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="text-xs font-extrabold text-[#1f5c3a]">₹{p.price}</span>
                      <span className="text-[10px] font-bold text-[#1A1410]/70">
                        Cost: ₹{costMock}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-[#b1f1c4] px-1.5 py-0.5 rounded-full">
                        +₹{marginAmount} ({marginPct}%)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      setEditingProduct(p);
                      setModalOpen(true);
                    }}
                    className="p-2 rounded-xl bg-[#F4A62A] hover:bg-[#F4A62A] border-2 border-[#1A1410] shadow-[1.5px_1.5px_0px_#1A1410] text-[#1A1410] transition-all cursor-pointer active:translate-x-[0.5px] active:translate-y-[0.5px]"
                    title="Edit Product"
                  >
                    <Pencil className="w-4 h-4 stroke-[2.2]" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete "${p.name}"?`)) {
                        onDeleteProduct(p.id);
                      }
                    }}
                    className="p-2 rounded-xl bg-[#F6F2E9] hover:bg-[#ffdad6] border-2 border-[#1A1410] shadow-[1.5px_1.5px_0px_#1A1410] text-[#B03A1E] transition-all cursor-pointer active:translate-x-[0.5px] active:translate-y-[0.5px]"
                    title="Delete Product"
                  >
                    <Trash2 className="w-4 h-4 stroke-[2.2]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Inventory Master Table */}
        <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#ede0d9]">
          <table className="w-full text-left text-xs font-['DM_Sans']">
            <thead className="bg-[#F6F2E9] text-[#1A1410]/70 uppercase tracking-wider font-bold text-[10px] border-b border-[#ede0d9]">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Retail / COGS</th>
                <th className="py-3 px-4">Live Stock</th>
                <th className="py-3 px-4">Velocity</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ede0d9] bg-[#F6F2E9]">
              {filteredProducts.map((p, idx) => {
                const costMock = Math.round((p.price || 999) * 0.45);
                const marginMock = Math.round((((p.price || 999) - costMock) / (p.price || 999)) * 100);
                const isCriticalStock = (p.stock || 0) <= 20;

                return (
                  <tr key={p.id} className="hover:bg-[#F6F2E9] transition-colors">
                    {/* Product & Tag */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#F6F2E9] border border-[#ede0d9] overflow-hidden shrink-0 flex items-center justify-center">
                          {p.image ? (
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <span className="material-symbols-outlined text-[18px] text-[#1A1410]/70">
                              image
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-[#1A1410] line-clamp-1 block text-sm">
                            {p.name}
                          </span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-[#1A1410]/70 font-mono">
                              SKU-{(p.id || '').slice(0, 6)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-[#F6F2E9] border border-[#ede0d9] font-medium text-[#1A1410] inline-block">
                        {p.category}
                      </span>
                    </td>

                    {/* Price & COGS */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-sm text-[#1A1410]">₹{p.price}</div>
                      <div className="flex items-center gap-1 text-[11px] text-[#1A1410]/70 mt-0.5">
                        <span>COGS: ₹{costMock}</span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-[#b1f1c4] px-1 rounded">
                          +{marginMock}%
                        </span>
                      </div>
                    </td>

                    {/* Stock Status with +/- delta buttons */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center border border-[#c0c9bf] rounded-lg bg-[#F6F2E9] overflow-hidden shadow-xs">
                          <button
                            onClick={() => onStockDelta(p.id, -1)}
                            className="px-2 py-1 text-xs hover:bg-[#F6F2E9] text-[#1A1410] font-bold"
                            title="Decrease Stock"
                          >
                            -
                          </button>
                          <span className="px-2 py-1 text-xs font-bold text-[#1A1410] min-w-[28px] text-center">
                            {p.stock}
                          </span>
                          <button
                            onClick={() => onStockDelta(p.id, 1)}
                            className="px-2 py-1 text-xs hover:bg-[#F6F2E9] text-[#1A1410] font-bold"
                            title="Increase Stock"
                          >
                            +
                          </button>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                            isCriticalStock
                              ? 'bg-[#ffdad6] text-[#B03A1E]'
                              : 'bg-[#b1f1c4] text-[#00210f]'
                          }`}
                        >
                          {isCriticalStock ? 'Low Stock' : 'In Stock'}
                        </span>
                      </div>
                    </td>

                    {/* Velocity */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#1A1410]">
                        {[84, 42, 63, 19, 31][idx % 5]} Sold
                      </div>
                      <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[12px]">trending_up</span>
                        Top Mover
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setEditingProduct(p);
                            setModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg bg-[#F6F2E9] border border-[#ede0d9] hover:bg-[#ede0d9] text-[#1f5c3a] transition-colors"
                          title="Edit Product"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete "${p.name}"?`)) {
                              onDeleteProduct(p.id);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-[#F6F2E9] border border-[#ede0d9] hover:bg-[#ffdad6] text-[#B03A1E] transition-colors"
                          title="Delete Product"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Slide-over Modal */}
      <AdminProductModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProduct(null);
        }}
        editingProduct={editingProduct}
        onSave={onSaveProduct}
      />
    </div>
  );
}
