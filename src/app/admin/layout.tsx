import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shokh • Admin Hub | അഡ്മിൻ കൺസോൾ',
  description: 'Everyday finds, a little different. Mobile-first Admin Portal for Shokh Store.',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827] antialiased selection:bg-[#FACC15] selection:text-[#111827] font-hatke-body">
      {children}
    </div>
  );
}
