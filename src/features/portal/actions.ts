'use server';

import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';
import { Currency } from '@/lib/enums';;
import { revalidatePath } from 'next/cache';
import { serializeData } from '@/lib/utils';

// Helper to get the current B2B user's customer record
async function getMyCustomer() {
  const userId = (await headers()).get('x-user-id');
  if (!userId) throw new Error('Unauthorized');

  const customer = await prisma.customer.findUnique({
    where: { userId }
  });

  if (!customer) throw new Error('Customer profile not found');
  return customer;
}

export async function getPortalCatalog(search?: string, categoryId?: string) {
  const where: any = { isActive: true };
  
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { sku: { contains: search, mode: 'insensitive' } },
      { oemReference: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      category: true,
    },
    orderBy: { name: 'asc' }
  });
  return serializeData(products);
}

export async function getPortalProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id, isActive: true },
    include: {
      category: true,
    }
  });
  return serializeData(product);
}

export async function getPortalOrders() {
  const customer = await getMyCustomer();

  const orders = await prisma.order.findMany({
    where: { customerId: customer.id },
    include: {
      items: {
        include: { product: true }
      },
      invoices: true,
      deliveries: true,
    },
    orderBy: { createdAt: 'desc' }
  });
  return serializeData(orders);
}

export async function getPortalInvoices() {
  const customer = await getMyCustomer();

  const invoices = await prisma.invoice.findMany({
    where: { customerId: customer.id },
    include: {
      order: true,
      payments: true,
    },
    orderBy: { createdAt: 'desc' }
  });
  return serializeData(invoices);
}

export async function createPortalOrder(items: Array<{ productId: string; quantity: number }>) {
  try {
    const userId = (await headers()).get('x-user-id');
    if (!userId) throw new Error('Unauthorized');

    const customer = await getMyCustomer();

    // Fetch products to get prices
    const productIds = items.map(i => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } }
    });

    const productMap = new Map(products.map(p => [p.id, p]));

    let totalHT = 0;
    const orderItems = items.map(item => {
      const product = productMap.get(item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);

      const unitPrice = Number(product.sellingPrice);
      const lineTotal = item.quantity * unitPrice;
      totalHT += lineTotal;

      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        discount: 0,
        totalPrice: lineTotal
      };
    });

    const tvaRate = 20; // Default
    const tvaAmount = totalHT * (tvaRate / 100);
    const totalTTC = totalHT + tvaAmount;

    // Generate reference
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const countToday = await prisma.order.count({
      where: {
        createdAt: {
          gte: new Date(today.setHours(0, 0, 0, 0)),
          lt: new Date(today.setHours(23, 59, 59, 999))
        }
      }
    });
    const reference = `CMD-${dateStr}-${String(countToday + 1).padStart(3, '0')}`;

    const order = await prisma.order.create({
      data: {
        reference,
        customerId: customer.id,
        userId,
        status: 'PENDING',
        currency: customer.currency,
        totalHT,
        tvaRate,
        tvaAmount,
        totalTTC,
        items: {
          create: orderItems
        }
      }
    });

    revalidatePath('/portal/my-orders');
    return { success: true, id: order.id };
  } catch (error) {
    console.error('Portal order error:', error);
    return { error: 'Erreur lors de la création de la commande.' };
  }
}
