'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { OrderStatus, Currency } from '@/lib/enums';;
import { headers } from 'next/headers';

export async function getOrders(search?: string) {
  return prisma.order.findMany({
    where: search ? {
      OR: [
        { reference: { contains: search, mode: 'insensitive' } },
        { customer: { companyName: { contains: search, mode: 'insensitive' } } },
      ]
    } : undefined,
    include: {
      customer: true,
      items: true,
      user: true,
      invoices: true,
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      customer: true,
      items: {
        include: {
          product: true,
        }
      },
      user: true,
      invoices: true,
      deliveries: true,
    }
  });
}

export async function createOrder(data: {
  customerId: string;
  items: Array<{ productId: string; quantity: number; unitPrice: number; discount?: number }>;
  tvaRate: number;
  currency: Currency;
}) {
  try {
    const userId = (await headers()).get('x-user-id');
    if (!userId) throw new Error('Unauthorized');

    let totalHT = 0;
    const itemsWithTotals = data.items.map(item => {
      const discount = item.discount || 0;
      const lineTotal = item.quantity * item.unitPrice * (1 - discount / 100);
      totalHT += lineTotal;
      return {
        ...item,
        discount,
        totalPrice: lineTotal
      };
    });

    const tvaAmount = totalHT * (data.tvaRate / 100);
    const totalTTC = totalHT + tvaAmount;

    // Generate reference CMD-YYYYMMDD-XXX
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
        customerId: data.customerId,
        userId,
        status: OrderStatus.CONFIRMED,
        currency: data.currency,
        totalHT,
        tvaRate: data.tvaRate,
        tvaAmount,
        totalTTC,
        items: {
          create: itemsWithTotals
        }
      }
    });

    revalidatePath('/dashboard/orders');
    return { success: true, id: order.id };
  } catch (error) {
    console.error('Create order error:', error);
    return { error: 'Erreur lors de la création de la commande.' };
  }
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  try {
    await prisma.order.update({
      where: { id },
      data: { status }
    });
    revalidatePath('/dashboard/orders');
    revalidatePath(`/dashboard/orders/${id}`);
    return { success: true };
  } catch (error) {
    return { error: 'Erreur lors de la mise à jour du statut.' };
  }
}
