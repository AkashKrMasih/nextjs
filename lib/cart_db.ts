import 'server-only';
import { prisma } from '@/lib/prisma'; // existing Prisma client singleton
import { getOrCreateGuestSessionId, getGuestSessionId } from '@/lib/cart_session';
import { auth } from '@/lib/auth';
import { validateOrderQuantity } from '@/lib/order-quantity';

export type CartItemDTO = {
  id: string;
  name: string;
  price: string;
  quantity: number;
};

const cartItemsInclude = {
  items: {
    include: { variant: { select: { productId: true } } },
  },
} as const;

type CartItemRow = {
  variantId: string;
  name: string;
  price: unknown;
  quantity: number;
  variant: { productId: string };
};

async function getCurrentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

/**
 * Finds the caller's active cart (by userId if logged in, else guest
 * sessionId), creating one if it doesn't exist yet.
 */
async function getOrCreateCart() {
  const userId = await getCurrentUserId();

  if (userId) {
    const existing = await prisma.cart.findFirst({
      where: { userId, status: 'ACTIVE' },
      ...cartItemsInclude,
    });
    if (existing) return existing;
    return prisma.cart.create({
      data: { userId, status: 'ACTIVE' },
      ...cartItemsInclude,
    });
  }

  const sessionId = await getOrCreateGuestSessionId();
  const existing = await prisma.cart.findFirst({
    where: { sessionId, status: 'ACTIVE' },
    ...cartItemsInclude,
  });
  if (existing) return existing;
  return prisma.cart.create({
    data: { sessionId, status: 'ACTIVE' },
    ...cartItemsInclude,
  });
}

async function resolveDefaultVariantId(productId: string): Promise<string> {
  const variant = await prisma.productVariant.findFirst({
    where: { productId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    select: { id: true },
  });
  if (!variant) {
    throw new Error('Product has no purchasable variant');
  }
  return variant.id;
}

function toDTO(items: CartItemRow[]): CartItemDTO[] {
  return items.map((i) => ({
    id: i.variant.productId,
    name: i.name,
    price: String(i.price),
    quantity: i.quantity,
  }));
}

export async function readCart(): Promise<CartItemDTO[]> {
  const cart = await getOrCreateCart();
  return toDTO(cart.items);
}

async function assertOrderQuantity(productId: string, quantity: number) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { name: true, minOrderQuantity: true, maxOrderQuantity: true },
  });
  if (!product) {
    throw new Error('Product not found');
  }
  const error = validateOrderQuantity(product, quantity);
  if (error) {
    throw new Error(error);
  }
}

export async function addToCart(
  item: { id: string; name: string; price: string },
  quantity = 1
): Promise<CartItemDTO[]> {
  const productId = item.id.trim();
  if (!productId) {
    throw new Error('Invalid product');
  }

  const variantId = await resolveDefaultVariantId(productId);
  const cart = await getOrCreateCart();

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
    select: { quantity: true },
  });
  const nextQuantity = (existing?.quantity ?? 0) + quantity;
  await assertOrderQuantity(productId, nextQuantity);

  await prisma.cartItem.upsert({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
    update: { quantity: { increment: quantity } },
    create: {
      cartId: cart.id,
      variantId,
      name: item.name,
      price: item.price,
      quantity,
    },
  });

  return readCart();
}

export async function updateQuantity(productId: string, quantity: number): Promise<CartItemDTO[]> {
  const id = productId.trim();
  if (!id) {
    throw new Error('Invalid product');
  }

  const variantId = await resolveDefaultVariantId(id);
  const cart = await getOrCreateCart();

  if (quantity < 1) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id, variantId } });
  } else {
    await assertOrderQuantity(id, quantity);
    await prisma.cartItem.updateMany({
      where: { cartId: cart.id, variantId },
      data: { quantity },
    });
  }

  return readCart();
}

export async function removeFromCart(productId: string): Promise<CartItemDTO[]> {
  const id = productId.trim();
  if (!id) {
    throw new Error('Invalid product');
  }

  const variantId = await resolveDefaultVariantId(id);
  const cart = await getOrCreateCart();
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id, variantId } });
  return readCart();
}

export async function clearCart(): Promise<CartItemDTO[]> {
  const cart = await getOrCreateCart();
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  return [];
}

/**
 * Call right after a guest logs in. Merges the guest cart (by cookie) into
 * the now-authenticated user's cart, summing quantities on conflicts.
 */
export async function mergeGuestCartIntoUser(): Promise<void> {
  const userId = await getCurrentUserId();
  const guestSessionId = await getGuestSessionId();
  if (!userId || !guestSessionId) return;

  const guestCart = await prisma.cart.findFirst({
    where: { sessionId: guestSessionId, status: 'ACTIVE' },
    include: { items: { include: { variant: { select: { productId: true } } } } },
  });
  if (!guestCart || guestCart.items.length === 0) return;

  const userCart = await prisma.cart.upsert({
    where: { id: (await getOrCreateCart()).id },
    update: {},
    create: { userId, status: 'ACTIVE' },
  });

  for (const item of guestCart.items) {
    const productId = item.variant.productId;
    const existing = await prisma.cartItem.findUnique({
      where: { cartId_variantId: { cartId: userCart.id, variantId: item.variantId } },
      select: { quantity: true },
    });
    const nextQuantity = (existing?.quantity ?? 0) + item.quantity;
    await assertOrderQuantity(productId, nextQuantity);

    await prisma.cartItem.upsert({
      where: { cartId_variantId: { cartId: userCart.id, variantId: item.variantId } },
      update: { quantity: { increment: item.quantity } },
      create: {
        cartId: userCart.id,
        variantId: item.variantId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      },
    });
  }

  await prisma.cart.update({ where: { id: guestCart.id }, data: { status: 'ABANDONED' } });
}