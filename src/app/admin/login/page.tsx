'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.replace('/admin');
        router.refresh();
        return;
      }
      setError(res.status === 404 ? 'Admin access is not configured on this deployment.' : 'Wrong password.');
    } catch {
      setError('Could not reach the server. Try again.');
    }
    setBusy(false);
  }

  return (
    <main className="min-h-screen bg-[#fff8f5] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border-2 border-[#1f5c3a] rounded-[32px] p-6 sm:p-8 shadow-[6px_6px_0px_#1f5c3a]">
        <div className="text-center mb-6">
          <span className="font-['Bricolage_Grotesque'] text-4xl font-extrabold tracking-tight text-[#1f5c3a]">
            Hat<span className="inline-block transform rotate-[9deg] text-[#feae32]">k</span>e
          </span>
          <p className="mt-1 text-xs font-bold text-[#835400]">Admin sign in</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-xs font-bold text-[#211a16]" htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full text-center text-lg font-mono py-2.5 px-4 bg-[#fff8f5] border-2 border-[#c0c9bf] rounded-2xl focus:border-[#1f5c3a] focus:outline-none focus:ring-2 focus:ring-[#1f5c3a]/20"
            autoFocus
          />
          {error && <p className="text-xs font-medium text-[#ba1a1a] bg-[#ffdad6] p-2 rounded-xl">{error}</p>}
          <button type="submit" disabled={busy} className="w-full py-3 rounded-2xl bg-[#1f5c3a] hover:bg-[#14462b] disabled:opacity-60 text-white font-bold text-sm shadow-[3px_3px_0px_#211a16] transition-all">
            {busy ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <a href="/" className="inline-block mt-4 text-xs text-[#707971] hover:text-[#1f5c3a] underline">Back to the store</a>
      </div>
    </main>
  );
}
