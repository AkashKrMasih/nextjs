import { NextResponse } from 'next/server';
import { updateCategoryFromForm } from '@/lib/categories';

function parseCategoryRouteId(id: string) {
  const trimmed = id.trim();
  return trimmed || null;
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const categoryId = parseCategoryRouteId(id);
  if (!categoryId) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  const formData = await request.formData();
  const category = await updateCategoryFromForm(categoryId, formData);
  if ('error' in category) {
    return NextResponse.json(
      { error: category.error },
      { status: 'status' in category ? category.status : 400 }
    );
  }
  return NextResponse.json(category);
}