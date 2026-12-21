'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Plus, Minus, Trash2, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import type { Product } from '@/lib/types';

interface CartItem {
  product: Product;
  quantity: number;
}

const CART_KEY = 'hpc_eze_cart_v1';

function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function HomePage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) setCart(JSON.parse(saved) as CartItem[]);
    } catch {
      // ignore storage errors
    }

    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        setProducts(Array.isArray(data.products) ? data.products : []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: Math.min(10, i.quantity + 1) } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setCartOpen(true);
  }

  function updateQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, quantity: Math.max(0, Math.min(10, i.quantity + delta)) } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }

  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];
  const filtered = category === 'All' ? products : products.filter((p) => p.category === category);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotalCents = cart.reduce((sum, i) => sum + i.product.priceCents * i.quantity, 0);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 font-bold text-zinc-950">
              H
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight">HPC EZE</p>
              <p className="text-xs text-zinc-400">Digital Goods Store</p>
            </div>
          </div>

          <button
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium transition hover:border-emerald-500/60 hover:bg-zinc-800"
          >
            <ShoppingBag className="h-4 w-4 text-emerald-400" />
            <span>Cart</span>
            <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-semibold text-zinc-950">
              {cartCount}
            </span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <section className="mb-12 rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-emerald-950/40 p-8 md:p-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            Instant Digital Delivery
          </div>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight md:text-5xl">
            Tools, UI kits, and playbooks built to ship faster.
          </h1>
          <p className="mt-4 max-w-xl text-zinc-400">
            Browse curated digital products from HPC EZE. Test the full mock checkout flow and get an instant downloadable receipt &amp; license file.
          </p>
        </section>

        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                category === cat
                  ? 'bg-emerald-500 text-zinc-950'
                  : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900/60" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((product) => (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 transition hover:border-zinc-700"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-emerald-400">
                      {product.category}
                    </span>
                    {product.badge && (
                      <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                        {product.badge}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-semibold">{product.title}</h2>
                  <p className="mt-2 text-sm text-zinc-400">{product.description}</p>

                  <ul className="mt-4 space-y-1.5">
                    {product.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2 text-sm text-zinc-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-zinc-800 pt-4">
                  <div>
                    <p className="text-2xl font-bold">{formatPrice(product.priceCents)}</p>
                    <p className="text-xs text-zinc-500">{product.fileSize} · Digital download</p>
                  </div>
                  <button
                    onClick={() => addToCart(product)}
                    className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
                  >
                    Add to Cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {cartOpen && (
        <div className="fixed inset-0 z-30 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col border-l border-zinc-800 bg-zinc-950 p-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <h2 className="text-lg font-semibold">Your Cart ({cartCount})</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="text-sm text-zinc-400 hover:text-zinc-100"
              >
                Close
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto py-4">
              {cart.length === 0 ? (
                <p className="text-sm text-zinc-500">Your cart is empty. Add a product to get started.</p>
              ) : (
                cart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{product.title}</p>
                      <p className="text-xs text-zinc-400">{formatPrice(product.priceCents)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQty(product.id, -1)}
                        className="rounded-lg border border-zinc-700 p-1 hover:bg-zinc-800"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm">{quantity}</span>
                      <button
                        onClick={() => updateQty(product.id, 1)}
                        className="rounded-lg border border-zinc-700 p-1 hover:bg-zinc-800"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => updateQty(product.id, -quantity)}
                        className="ml-1 rounded-lg p-1 text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-zinc-800 pt-4">
              <div className="mb-4 flex items-center justify-between text-base font-semibold">
                <span>Total</span>
                <span>{formatPrice(cartTotalCents)}</span>
              </div>
              <button
                disabled={cart.length === 0}
                onClick={() => router.push('/checkout')}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}