import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  isForeignKeyConstraint,
  isUniqueConstraint,
  parseProductFormData,
  updateProductFromForm,
} from '@/lib/product-form';

function parseProductRouteId(id: string) {
  const trimmed = id.trim();
  return trimmed || null;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const productId = parseProductRouteId(id);
  if (!productId) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json(product);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const productId = parseProductRouteId(id);
  if (!productId) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const formData = await request.formData();
  const parsed = await parseProductFormData(formData);
  if ('error' in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const product = await updateProductFromForm(productId, parsed);
    if ('error' in product) {
      return NextResponse.json({ error: product.error }, { status: 400 });
    }
    return NextResponse.json(product);
  } catch (error) {
    if (isUniqueConstraint(error)) {
      return NextResponse.json({ error: 'A variant SKU already exists' }, { status: 400 });
    }
    if (isForeignKeyConstraint(error)) {
      return NextResponse.json(
        { error: 'A variant in a cart or order cannot be removed.' },
        { status: 400 }
      );
    }
    throw error;
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const productId = parseProductRouteId(id);
  if (!productId) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  await prisma.product.delete({ where: { id: productId } });
  return NextResponse.json({ success: true });
}