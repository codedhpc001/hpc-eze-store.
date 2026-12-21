'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CreditCard, Landmark, ShieldCheck, AlertCircle } from 'lucide-react';
import type { Product } from '@/lib/types';

interface CartItem {
  product: Product;
  quantity: number;
}

const CART_KEY = 'hpc_eze_cart_v1';

function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'MOCK_CARD' | 'MOCK_TRANSFER'>('MOCK_CARD');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) setCart(JSON.parse(saved) as CartItem[]);
    } catch {
      // ignore storage errors
    }
  }, []);

  const totalCents = cart.reduce((sum, i) => sum + i.product.priceCents * i.quantity, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          paymentMethod,
          simulateFailure,
          items: cart.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Payment failed. Please try again.');
        setSubmitting(false);
        return;
      }

      try {
        localStorage.removeItem(CART_KEY);
      } catch {
        // ignore storage errors
      }

      router.push(`/orders/${data.order.id}`);
    } catch {
      setError('Network error. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to HPC EZE Store
        </Link>

        <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Mock checkout environment — no real money is charged.
        </p>

        {cart.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
            <p className="text-zinc-400">Your cart is empty.</p>
            <Link
              href="/"
              className="mt-4 inline-block rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 md:grid-cols-5">
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 md:col-span-3"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-zinc-300">Full Name</label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Chinedu Okafor"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-zinc-300">Email Address</label>
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-zinc-300">Payment Method</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('MOCK_CARD')}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                      paymentMethod === 'MOCK_CARD'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                        : 'border-zinc-700 bg-zinc-950 text-zinc-300'
                    }`}
                  >
                    <CreditCard className="h-4 w-4" />
                    Mock Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('MOCK_TRANSFER')}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                      paymentMethod === 'MOCK_TRANSFER'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                        : 'border-zinc-700 bg-zinc-950 text-zinc-300'
                    }`}
                  >
                    <Landmark className="h-4 w-4" />
                    Mock Bank Transfer
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={simulateFailure}
                  onChange={(e) => setSimulateFailure(e.target.checked)}
                  className="h-4 w-4 accent-emerald-500"
                />
                <span>Simulate payment failure (for testing)</span>
              </label>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                disabled={submitting}
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {submitting ? 'Processing...' : `Pay ${formatPrice(totalCents)}`}
              </button>
            </form>

            <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 md:col-span-2">
              <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>
              <div className="space-y-3 border-b border-zinc-800 pb-4">
                {cart.map(({ product, quantity }) => (
                  <div key={product.id} className="flex justify-between gap-3 text-sm">
                    <span className="text-zinc-300">
                      {product.title} × {quantity}
                    </span>
                    <span className="font-medium">
                      {formatPrice(product.priceCents * quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between text-base font-bold">
                <span>Total</span>
                <span>{formatPrice(totalCents)}</span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}