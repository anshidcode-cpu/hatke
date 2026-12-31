import React, { Suspense } from 'react';
import { initialProducts } from '@/lib/seed-data';
import Product3DInspector from '@/components/Product3DInspector';

export function generateStaticParams() {
  return initialProducts.map((product) => ({
    id: product.id,
  }));
}

async function InspectResolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Product3DInspector productId={id} />;
}

export default function InspectProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F2E9] flex items-center justify-center text-sm font-black text-[#1F5C3A]">
          Loading 3D Parts Inspector...
        </div>
      }
    >
      <InspectResolved params={params} />
    </Suspense>
  );
}
