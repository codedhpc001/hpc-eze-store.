import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createOrder, getProductById } from '@/lib/store';
import type { Order, OrderItem } from '../../../lib/types';

interface CheckoutPayload {
  customerName?: string;
  customerEmail?: string;
  paymentMethod?: 'MOCK_CARD' | 'MOCK_TRANSFER';
  simulateFailure?: boolean;
  items?: Array<{ productId: string; quantity: number }>;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CheckoutPayload;
    const customerName = body.customerName?.trim() || '';
    const customerEmail = body.customerEmail?.trim() || '';
    const paymentMethod = body.paymentMethod === 'MOCK_TRANSFER' ? 'MOCK_TRANSFER' : 'MOCK_CARD';
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerEmail || !customerEmail.includes('@')) {
      return NextResponse.json(
        { error: 'Please provide a valid full name and email address.' },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }

    const verifiedItems: OrderItem[] = [];
    let totalCents = 0;

    for (const item of rawItems) {
      const product = await getProductById(item.productId);
      const quantity = Math.max(1, Math.min(10, Math.floor(Number(item.quantity) || 1)));
      if (!product) {
        return NextResponse.json(
          { error: `Product not found: ${item.productId}` },
          { status: 404 }
        );
      }
      verifiedItems.push({
        productId: product.id,
        title: product.title,
        unitPriceCents: product.priceCents,
        quantity,
        fileName: product.fileName,
      });
      totalCents += product.priceCents * quantity;
    }

    const order: Order = {
      id: `ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      customerName,
      customerEmail,
      paymentMethod,
      reference: `HPC-${Date.now()}`,
      status: body.simulateFailure ? 'FAILED' : 'PAID',
      totalCents,
      items: verifiedItems,
      createdAt: new Date().toISOString(),
    };

     await createOrder(order);

    if (order.status === 'FAILED') {
      return NextResponse.json(
        { error: 'Mock payment declined. Try again without simulating failure.', order },
        { status: 402 }
      );
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Checkout failed. Please try again.' }, { status: 500 });
  }
}