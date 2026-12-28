'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Product, Order, OrderStatus } from '@/lib/types';
import { initialProducts, initialOrders } from '@/lib/seed-data';

import AdminSidebar, { AdminNavTab } from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import AdminDashboardTab from '@/components/admin/AdminDashboardTab';
import AdminProductsTab from '@/components/admin/AdminProductsTab';
import AdminOrdersTab from '@/components/admin/AdminOrdersTab';
import AdminMarketingTab from '@/components/admin/AdminMarketingTab';
import AdminFestivalTab from '@/components/admin/AdminFestivalTab';
import AdminReviewsTab from '@/components/admin/AdminReviewsTab';
import AdminFinanceTab from '@/components/admin/AdminFinanceTab';

export default function AdminPage() {

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<AdminNavTab>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Live data
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [isLoading, setIsLoading] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fetch store data
  const refreshData = async () => {
    setIsLoading(true);
    try {
      const [prodRes, ordRes] = await Promise.all([
        fetch('/api/products').catch(() => null),
        fetch('/api/orders').catch(() => null),
      ]);

      if (prodRes?.ok) {
        const d = await prodRes.json();
        if (d.products && Array.isArray(d.products) && d.products.length > 0) {
          setProducts(d.products);
        }
      }
      if (ordRes?.ok) {
        const d = await ordRes.json();
        if (d.orders && Array.isArray(d.orders) && d.orders.length > 0) {
          setOrders(d.orders);
        }
      }
      showToast('Storefront telemetry synced with Kerala hubs.');
    } catch {
      // Fallback already in place with initial seeds
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Keyboard shortcut ⌘K or Ctrl+K for focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
        if (searchInput) searchInput.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Quick stock adjustment (+/- delta)
  const handleStockDelta = async (id: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, stock: Math.max(0, (p.stock || 0) + delta) } : p
      )
    );
    try {
      await fetch('/api/products/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, delta }),
      });
      showToast(`Stock updated (${delta > 0 ? `+${delta}` : delta})`);
    } catch {
      // Fallback retains optimistic update
    }
  };

  // Save product (Add or Edit)
  const handleSaveProduct = async (productData: Partial<Product>) => {
    if (productData.id) {
      // Edit existing
      setProducts((prev) =>
        prev.map((p) => (p.id === productData.id ? ({ ...p, ...productData } as Product) : p))
      );
      try {
        await fetch(`/api/products/${productData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData),
        });
      } catch {
        // optimistic state persists
      }
      showToast('Product updated & synced to Kerala live bazaar!');
    } else {
      // Create new
      const newId = `hk-prod-${Date.now().toString(36)}`;
      const newProduct: Product = {
        id: newId,
        name: productData.name || 'New Hatke Item',
        nameMl: productData.nameMl || 'ഹാത്കെ ഉൽപ്പന്നം',
        category: productData.category || 'Kitchen',
        categorySlug: (productData.category || 'Kitchen').toLowerCase().replace(/\s+/g, '-'),
        price: productData.price || 999,
        originalPrice: productData.originalPrice || 1499,
        costPrice: (productData as any).costPrice || 450,
        discountPercent:
          productData.originalPrice && productData.originalPrice > (productData.price || 0)
            ? Math.round(
                ((productData.originalPrice - (productData.price || 0)) / productData.originalPrice) *
                  100
              )
            : 0,
        rating: 4.8,
        reviewCount: 1,
        image: productData.image || '/products/cookware.jpg',
        description: productData.description || 'Everyday finds, a little different.',
        descriptionMl: productData.descriptionMl || '',
        features: ['100% Desi Craft', 'Tested for Quality'],
        specs: { Origin: 'Kerala', Quality: 'Premium' },
        stock: productData.stock || 25,
        badge: (productData.badge as any) || 'New find',
        tileColor: 'leaf',
        tags: productData.tags || ['Kerala', 'Desi'],
        isFeatured: productData.isFeatured ?? true,
        createdAt: new Date().toISOString(),
      };

      setProducts((prev) => [newProduct, ...prev]);
      try {
        await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newProduct),
        });
      } catch {
        // optimistic state persists
      }
      showToast('New product added to catalog!');
    }
  };

  // Delete product
  const handleDeleteProduct = async (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      showToast('Product removed from catalog.');
    } catch {
      // optimistic state persists
    }
  };

  // Update order status
  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      showToast(`Order #${orderId} status updated to "${newStatus}".`);
    } catch {
      // optimistic state persists
    }
  };

  // Calculate badges
  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Processing'
  ).length;
  const lowStockCount = products.filter((p) => (p.stock || 0) <= 20).length;

  // -------------------------------------------------------------
  // AUTHENTICATED ADMIN LAYOUT
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#fff8f5] text-[#211a16] selection:bg-[#feae32] selection:text-[#211a16] flex flex-col">
      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#1f5c3a] text-white rounded-2xl shadow-2xl border-2 border-[#feae32] animate-in fade-in slide-in-from-bottom-4 duration-200">
          <span className="material-symbols-outlined text-[20px] text-[#feae32]">
            check_circle
          </span>
          <span className="text-xs font-['DM_Sans'] font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Desktop Fixed Sidebar & Mobile Drawer */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        pendingOrdersCount={pendingOrdersCount}
        lowStockCount={lowStockCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-72 transition-all">
        {/* Top Sticky Header */}
        <AdminHeader
          onOpenMobile={() => setMobileNavOpen(true)}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          onRefresh={refreshData}
          isLoading={isLoading}
          onLogout={() => {
            fetch('/api/admin/logout', { method: 'POST' }).finally(() => {
              window.location.href = '/admin/login';
            });
          }}
        />

        {/* Tab Content Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <AdminDashboardTab
              products={products}
              orders={orders}
              onSelectTab={setActiveTab}
              onStockDelta={handleStockDelta}
            />
          )}

          {activeTab === 'products' && (
            <AdminProductsTab
              products={products}
              onStockDelta={handleStockDelta}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              searchQuery={globalSearch}
            />
          )}

          {activeTab === 'orders' && (
            <AdminOrdersTab
              orders={orders}
              onUpdateStatus={handleUpdateOrderStatus}
              searchQuery={globalSearch}
            />
          )}

          {activeTab === 'marketing' && <AdminMarketingTab />}

          {activeTab === 'festival' && <AdminFestivalTab />}

          {activeTab === 'reviews' && <AdminReviewsTab />}

          {activeTab === 'finance' && <AdminFinanceTab />}
        </main>
      </div>
    </div>
  );
}
