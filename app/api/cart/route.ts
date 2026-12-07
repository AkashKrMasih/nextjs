import { NextRequest, NextResponse } from 'next/server';
import { readCart, addToCart, updateQuantity, removeFromCart, clearCart } from '@/lib/cart_db';

export async function GET() {
  const items = await readCart();
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { id, name, price, quantity } = body ?? {};
  const productId = typeof id === 'string' ? id.trim() : '';
  if (!productId || !name || !price) {
    return NextResponse.json({ error: 'id, name, and price are required' }, { status: 400 });
  }
  try {
    const items = await addToCart({ id: productId, name, price }, quantity ?? 1);
    return NextResponse.json({ items });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not add to cart';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { id, quantity } = body ?? {};
  const productId = typeof id === 'string' ? id.trim() : '';
  if (!productId || typeof quantity !== 'number') {
    return NextResponse.json({ error: 'id and quantity are required' }, { status: 400 });
  }
  try {
    const items = await updateQuantity(productId, quantity);
    return NextResponse.json({ items });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not update cart';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const idParam = searchParams.get('id');

  if (idParam === null) {
    const items = await clearCart();
    return NextResponse.json({ items });
  }

  const productId = idParam.trim();
  if (!productId) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  try {
    const items = await removeFromCart(productId);
    return NextResponse.json({ items });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not remove item';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}