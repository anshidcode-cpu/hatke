'use client';

import React, { useState, useEffect } from 'react';
import { Product } from '@/lib/types';

interface AdminProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingProduct: Product | null;
  onSave: (productData: Partial<Product>) => Promise<void>;
}

export default function AdminProductModal({
  isOpen,
  onClose,
  editingProduct,
  onSave,
}: AdminProductModalProps) {
  const [name, setName] = useState('');
  const [nameMl, setNameMl] = useState('');
  const [category, setCategory] = useState('Kitchen & Appliances');
  const [price, setPrice] = useState(999);
  const [originalPrice, setOriginalPrice] = useState(1499);
  const [costPrice, setCostPrice] = useState(450);
  const [serviceCharge, setServiceCharge] = useState(49);
  const [walletCashback, setWalletCashback] = useState(25);
  const [stock, setStock] = useState(25);
  const [image, setImage] = useState('/products/cookware.jpg');
  const [badge, setBadge] = useState<string>('New find');
  const [tileColor, setTileColor] = useState<string>('#FCE39D');
  const [description, setDescription] = useState('');
  const [descriptionMl, setDescriptionMl] = useState('');
  const [tags, setTags] = useState('Kerala, Desi, Clever');
  const [isFeatured, setIsFeatured] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name || '');
      setNameMl(editingProduct.nameMl || '');
      setCategory(editingProduct.category || 'Kitchen & Appliances');
      setPrice(editingProduct.price || 999);
      setOriginalPrice(editingProduct.originalPrice || 1499);
      setCostPrice((editingProduct as any).costPrice || Math.round((editingProduct.price || 999) * 0.45));
      setServiceCharge((editingProduct as any).serviceCharge || 49);
      setWalletCashback((editingProduct as any).walletCashback || 25);
      setStock(editingProduct.stock || 25);
      setImage(editingProduct.image || '/products/cookware.jpg');
      setBadge(editingProduct.badge || 'New find');
      setTileColor(editingProduct.tileColor && editingProduct.tileColor.startsWith('#') ? editingProduct.tileColor : '#FCE39D');
      setDescription(editingProduct.description || '');
      setDescriptionMl(editingProduct.descriptionMl || '');
      setTags(Array.isArray(editingProduct.tags) ? editingProduct.tags.join(', ') : 'Kerala, Desi');
      setIsFeatured(editingProduct.isFeatured ?? true);
    } else {
      // Default new product template
      setName('');
      setNameMl('');
      setCategory('Kitchen & Appliances');
      setPrice(799);
      setOriginalPrice(1199);
      setCostPrice(340);
      setServiceCharge(49);
      setWalletCashback(25);
      setStock(30);
      setImage('/products/cookware.jpg');
      setBadge('New find');
      setTileColor('#FCE39D');
      setDescription('');
      setDescriptionMl('');
      setTags('Kerala, Desi, Everyday');
      setIsFeatured(true);
    }
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  // Margin calculation
  const marginPercent = price > 0 ? Math.round(((price - costPrice) / price) * 100) : 0;
  const discountPercent =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const handleSubmit = async (status: 'published' | 'draft') => {
    setIsSubmitting(true);
    try {
      await onSave({
        id: editingProduct?.id,
        name,
        nameMl,
        category,
        price: Number(price),
        originalPrice: Number(originalPrice),
        walletCashback: Number(walletCashback),
        stock: Number(stock),
        image,
        badge: badge as any,
        tileColor: tileColor as any,
        description,
        descriptionMl,
        tags: tags.split(',').map((t) => t.trim()),
        isFeatured,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1A1410]/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#F6F2E9] border-2 border-[#1f5c3a] rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-[#F6F2E9] border-b border-[#ede0d9] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1f5c3a]" />
              <h3 className="font-['Bricolage_Grotesque'] text-lg font-bold text-[#1A1410]">
                {editingProduct ? 'Edit Hatke Product' : 'Add New Hatke Product'}
              </h3>
            </div>
            <p className="text-xs text-[#1A1410]/70 mt-0.5">
              List a new product to your Hatke catalog
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#ede0d9] text-[#1A1410]/70 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 overflow-y-auto font-['DM_Sans'] text-sm">
          {/* Product Title */}
          <div>
            <label className="block text-xs font-bold text-[#1A1410] mb-1">
              Product Title *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Classic Brass Diya"
              className="w-full bg-[#F6F2E9] border border-[#c0c9bf] rounded-xl px-3 py-2 text-sm focus:border-[#1f5c3a] focus:ring-1 focus:ring-[#1f5c3a] focus:outline-none"
              required
            />
          </div>

          {/* Category & Badge */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#1A1410] mb-1">Aisle / Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#F6F2E9] border border-[#c0c9bf] rounded-xl px-3 py-2 text-xs font-semibold focus:border-[#1f5c3a] focus:outline-none"
              >
                <option value="Kitchen & Appliances">Kitchen &amp; Appliances</option>
                <option value="Dress & Fashion">Dress &amp; Fashion</option>
                <option value="Desk & Study">Desk &amp; Study</option>
                <option value="Toys">Toys</option>
                <option value="Electronics">Electronics</option>
                <option value="Home & Decor">Home &amp; Decor</option>
                <option value="Storage">Storage</option>
                <option value="Travel Essentials">Travel Essentials</option>
                <option value="Jewellery">Jewellery</option>
                <option value="Health & Beauty">Health &amp; Beauty</option>
                <option value="Gathering">Gathering</option>
                <option value="Craft & Dining">Craft &amp; Dining</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A1410] mb-1">Badge Tag</label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full bg-[#F6F2E9] border border-[#c0c9bf] rounded-xl px-3 py-2 text-xs font-semibold focus:border-[#1f5c3a] focus:outline-none"
              >
                <option value="New find">New find</option>
                <option value="Only at Hatke">Only at Hatke</option>
                <option value="Viral on reels">Viral on reels</option>
                <option value="Kerala Special">Kerala Special</option>
                <option value="Vishu Special">Vishu Special</option>
              </select>
            </div>
          </div>

          {/* Pricing Matrix (4 Fields: Margin Price, Original Price, MRP Price, Service / Delivery Charge) */}
          <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#ede0d9] space-y-3">
            <span className="text-xs font-['Bricolage_Grotesque'] font-bold text-[#1A1410] uppercase tracking-wider block">
              Pricing &amp; Charges
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#1A1410]/70 mb-1">
                  Margin / Sale Price (₹) *
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full bg-[#F6F2E9] border border-[#c0c9bf] rounded-xl px-3 py-1.5 text-sm font-bold text-[#1f5c3a] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#1A1410]/70 mb-1">
                  Original Price (₹)
                </label>
                <input
                  type="number"
                  value={costPrice}
                  onChange={(e) => setCostPrice(Number(e.target.value))}
                  className="w-full bg-[#F6F2E9] border border-[#c0c9bf] rounded-xl px-3 py-1.5 text-sm text-[#1A1410] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#1A1410]/70 mb-1">
                  MRP Price (₹)
                </label>
                <input
                  type="number"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(Number(e.target.value))}
                  className="w-full bg-[#F6F2E9] border border-[#c0c9bf] rounded-xl px-3 py-1.5 text-sm line-through text-[#1A1410]/70 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#1A1410]/70 mb-1">
                  Service / Delivery (₹)
                </label>
                <input
                  type="number"
                  value={serviceCharge}
                  onChange={(e) => setServiceCharge(Number(e.target.value))}
                  className="w-full bg-[#F6F2E9] border border-[#c0c9bf] rounded-xl px-3 py-1.5 text-sm text-[#1A1410] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#1f5c3a] mb-1">
                  Wallet Credit (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={walletCashback}
                  onChange={(e) => setWalletCashback(Number(e.target.value))}
                  className="w-full bg-[#b1f1c4]/40 border border-[#1f5c3a]/40 rounded-xl px-3 py-1.5 text-sm font-bold text-[#1f5c3a] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#ede0d9] text-xs">
              <span className="text-[#1A1410]/70">
                Customer Discount: <strong className="text-emerald-700">{discountPercent}% OFF</strong>
              </span>
              <span className="font-bold text-[#1A1410]">
                Net Profit:{' '}
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-['Bricolage_Grotesque'] ${
                    marginPercent >= 40
                      ? 'bg-[#b1f1c4] text-[#00210f]'
                      : 'bg-[#ffddb5] text-[#835400]'
                  }`}
                >
                  +{marginPercent}% (₹{price - costPrice - serviceCharge - walletCashback} net/unit)
                </span>
              </span>
            </div>
          </div>

          {/* Image Upload, Remove BG & URL */}
          <div className="p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#ede0d9] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-bold text-[#1A1410]">
                Product Image (JPG / PNG / URL)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!image) return;
                    const img = new Image();
                    img.crossOrigin = 'anonymous';
                    img.onload = () => {
                      const canvas = document.createElement('canvas');
                      canvas.width = img.width;
                      canvas.height = img.height;
                      const ctx = canvas.getContext('2d');
                      if (!ctx) return;
                      ctx.drawImage(img, 0, 0);
                      try {
                        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                        const d = imgData.data;
                        // Sample top-left corner pixel as background reference
                        const bgR = d[0], bgG = d[1], bgB = d[2];
                        const threshold = 48;
                        for (let i = 0; i < d.length; i += 4) {
                          const dist = Math.sqrt(
                            (d[i] - bgR) ** 2 + (d[i + 1] - bgG) ** 2 + (d[i + 2] - bgB) ** 2
                          );
                          if (dist < threshold) {
                            d[i + 3] = 0;
                          } else if (dist < threshold + 20) {
                            d[i + 3] = Math.round(((dist - threshold) / 20) * 255);
                          }
                        }
                        ctx.putImageData(imgData, 0, 0);
                        setImage(canvas.toDataURL('image/png'));
                      } catch {
                        // Cross-origin URL cannot be pixel-edited in canvas
                      }
                    };
                    img.src = image;
                  }}
                  className="px-3 py-1 rounded-full bg-[#F4A62A] hover:bg-[#F4A62A] text-[#1A1410] border border-[#1A1410] text-[11px] font-black cursor-pointer transition-colors"
                >
                  ✨ Remove BG
                </button>
                <label className="px-3 py-1 rounded-full bg-[#1f5c3a] hover:bg-[#14462b] text-[#F6F2E9] text-[11px] font-bold cursor-pointer transition-colors">
                  Upload Photo
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const img = new Image();
                        img.onload = () => {
                          const maxDim = 800;
                          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                          const canvas = document.createElement('canvas');
                          canvas.width = Math.round(img.width * scale);
                          canvas.height = Math.round(img.height * scale);
                          const ctx = canvas.getContext('2d');
                          if (ctx) {
                            ctx.clearRect(0, 0, canvas.width, canvas.height);
                            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                            setImage(
                              isPng
                                ? canvas.toDataURL('image/png')
                                : canvas.toDataURL('image/jpeg', 0.88)
                            );
                          }
                        };
                        img.src = ev.target?.result as string;
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {image && (
                <div
                  className="w-16 h-16 rounded-2xl border-2 border-[#1A1410] overflow-hidden shrink-0 flex items-center justify-center p-1"
                  style={{ backgroundColor: tileColor }}
                >
                  <img src={image} alt="Preview" className="w-full h-full object-contain" />
                </div>
              )}
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Paste image URL (https://...) or upload JPG/PNG above"
                className="flex-1 bg-[#F6F2E9] border border-[#c0c9bf] rounded-xl px-3 py-2 text-xs focus:border-[#1f5c3a] focus:outline-none font-mono"
              />
            </div>

            {/* 2 Rows of Circular Color Swatches (No text labels) */}
            <div className="flex flex-col gap-2 pt-1">
              {/* Row 1: Light Theme Colors (Light Green, Light Off-White, Light Yellow) */}
              <div className="flex items-center gap-2.5">
                {['#D3E8C8', '#FAF8F0', '#FCE39D'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Background ${hex}`}
                    onClick={() => setTileColor(hex)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                      tileColor === hex
                        ? 'border-[#1A1410] ring-2 ring-[#1f5c3a] scale-110'
                        : 'border-[#1A1410]/40 hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              {/* Row 2: Solid Theme Colors (Deep Green, Bold Yellow, Pure White) */}
              <div className="flex items-center gap-2.5">
                {['#1F5C3A', '#F4A62A', '#F6F2E9'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Background ${hex}`}
                    onClick={() => setTileColor(hex)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                      tileColor === hex
                        ? 'border-[#1A1410] ring-2 ring-[#1f5c3a] scale-110'
                        : 'border-[#1A1410]/40 hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Product Description */}
          <div>
            <label className="block text-xs font-bold text-[#1A1410] mb-1.5">
              Product Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a clear description of the product, material, and features..."
              className="w-full bg-[#F6F2E9] border border-[#c0c9bf] rounded-xl p-3 text-xs focus:border-[#1f5c3a] focus:ring-1 focus:ring-[#1f5c3a] focus:outline-none leading-relaxed"
            />
          </div>
        </div>

        {/* Modal Sticky Footer Actions */}
        <div className="px-6 py-4 bg-[#F6F2E9] border-t border-[#ede0d9] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-bold text-[#1A1410]/70 hover:bg-[#ede0d9] transition-colors"
          >
            Discard Changes
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSubmitting || !name}
              onClick={() => handleSubmit('draft')}
              className="px-4 py-2 rounded-full text-xs font-bold text-[#1f5c3a] bg-[#F6F2E9] border border-[#1f5c3a] hover:bg-[#1f5c3a]/10 transition-colors"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={isSubmitting || !name}
              onClick={() => handleSubmit('published')}
              className="px-5 py-2.5 rounded-full text-xs font-['Bricolage_Grotesque'] font-bold text-[#F6F2E9] bg-[#1f5c3a] hover:bg-[#14462b] shadow-[2px_2px_0px_#1A1410] transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">cloud_done</span>
              <span>{isSubmitting ? 'Syncing...' : 'Publish to Live Bazaar'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
