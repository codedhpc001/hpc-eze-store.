import { NextRequest, NextResponse } from 'next/server';
import { getOrderById, getProductById } from '@/lib/store';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await context.params;
    const orderId = req.nextUrl.searchParams.get('orderId') || '';

    const product = await getProductById(productId);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (!orderId) {
      return NextResponse.json({ error: 'Missing orderId' }, { status: 400 });
    }

    const order = await getOrderById(orderId);
    if (!order || order.status !== 'PAID') {
      return NextResponse.json(
        { error: 'Download requires a paid order.' },
        { status: 403 }
      );
    }

    const ownsProduct = order.items.some((item) => item.productId === productId);
    if (!ownsProduct) {
      return NextResponse.json(
        { error: 'This product is not part of the order.' },
        { status: 403 }
      );
    }

    const content = [
      'HPC EZE DIGITAL DELIVERY RECEIPT & LICENSE',
      '========================================',
      `Order ID:      ${order.id}`,
      `Reference:     ${order.reference}`,
      `Customer:      ${order.customerName} (${order.customerEmail})`,
      `Product:       ${product.title}`,
      `Bundle File:   ${product.fileName} (${product.fileSize})`,
      `Issued At:     ${new Date().toISOString()}`,
      '',
      'Thank you for purchasing from HPC EZE.',
      'This file confirms your mock-checkout download entitlement.',
    ].join('\n');

    return new NextResponse(content, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="${product.fileName}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Download failed' }, { status: 500 });
  }
}