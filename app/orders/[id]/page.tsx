'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Download, XCircle } from 'lucide-react';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function OrderDetails() {
  const params = useParams<{ id: string }>();
  const orderId = params?.id || '';
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;

    fetch(`/api/orders/${encodeURIComponent(orderId)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Order not found.');
          return;
        }
        setOrder(data.order as Order);
      })
      .catch(() => setError('Failed to load order details.'))
      .finally(() => setLoading(false));
  }, [orderId]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to HPC EZE Store
        </Link>

        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900" />
        ) : error || !order ? (
          <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-8 text-center">
            <XCircle className="mx-auto mb-3 h-10 w-10 text-red-400" />
            <h1 className="text-xl font-bold">Order Unavailable</h1>
            <p className="mt-2 text-sm text-red-200">{error || 'Order not found.'}</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-6">
              <div>
                <div className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Order {order.status}
                </div>
                <h1 className="text-3xl font-bold tracking-tight">{order.id}</h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Reference: {order.reference} · {order.paymentMethod.replace('_', ' ')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-zinc-400">Total Paid</p>
                <p className="text-2xl font-bold">{formatPrice(order.totalCents)}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                <p className="text-zinc-500">Customer</p>
                <p className="mt-1 font-medium">{order.customerName}</p>
                <p className="text-zinc-400">{order.customerEmail}</p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                <p className="text-zinc-500">Created At</p>
                <p className="mt-1 font-medium">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <h2 className="mt-8 mb-4 text-lg font-semibold">Digital Downloads</h2>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                >
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-zinc-400">
                      Qty: {item.quantity} · {formatPrice(item.unitPriceCents)} each · {item.fileName}
                    </p>
                  </div>

                  {order.status === 'PAID' ? (
                    <a
                      href={`/api/download/${encodeURIComponent(item.productId)}?orderId=${encodeURIComponent(order.id)}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </a>
                  ) : (
                    <span className="rounded-lg bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-300">
                      Payment Failed
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-zinc-950 p-8 text-zinc-100">Loading order...</div>}>
      <OrderDetails />
    </Suspense>
  );
}