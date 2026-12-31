'use client';

import { CartItem, Product } from '@/lib/types';

const CART_KEY = 'hatke_cart';
const WISHLIST_KEY = 'hatke_wishlist';
const SAVED_KEY = 'hatke_saved_for_later';
const ENTERED_KEY = 'hatke_entered';

export function emitStoreSync() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('hatke-store-sync'));
  }
}

export function markHatkeEntered() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(ENTERED_KEY, '1');
    localStorage.setItem(ENTERED_KEY, '1');
    document.cookie = `${ENTERED_KEY}=1; max-age=604800; path=/; SameSite=Lax`;
  } catch {
    // ignore
  }
}

export function hasHatkeEntered(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (sessionStorage.getItem(ENTERED_KEY) === '1') return true;
    if (localStorage.getItem(ENTERED_KEY) === '1') return true;
    return document.cookie.split(';').some((c) => c.trim().startsWith(`${ENTERED_KEY}=1`));
  } catch {
    return false;
  }
}

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    emitStoreSync();
  } catch {
    // ignore
  }
}

export function addItemToCart(product: Product, quantity = 1): CartItem[] {
  const current = getCart();
  const existing = current.find((i) => i.product.id === product.id);
  const next = existing
    ? current.map((i) =>
        i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
      )
    : [...current, { product, quantity }];
  saveCart(next);
  return next;
}

export function getWishlist(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveWishlist(ids: string[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
    emitStoreSync();
  } catch {
    // ignore
  }
}

export function toggleWishlistId(productId: string): string[] {
  const current = getWishlist();
  const next = current.includes(productId)
    ? current.filter((id) => id !== productId)
    : [...current, productId];
  saveWishlist(next);
  return next;
}

export function getSavedForLater(): Product[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSavedForLater(products: Product[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(products));
    emitStoreSync();
  } catch {
    // ignore
  }
}
