'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { QuotationStatus, Currency } from '@/lib/enums';;
import { headers } from 'next/headers';
import { requireAuth } from '@/lib/auth';

export async function getQuotations(search?: string) {
  return prisma.quotation.findMany({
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
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function getQuotationById(id: string) {
  return prisma.quotation.findUnique({
    where: { id },
    include: {
      customer: true,
      items: {
        include: {
          product: true,
        }
      },
      user: true,
    }
  });
}

export async function createQuotation(data: {
  customerId: string;
  items: Array<{ productId: string; quantity: number; unitPrice: number; discount: number }>;
  tvaRate: number;
  currency: Currency;
  validUntil: Date;
  notes?: string;
}) {
  try {
    const user = await requireAuth();
    const userId = user.id;

    // Calculate totals
    let totalHT = 0;
    const itemsWithTotals = data.items.map(item => {
      const lineTotal = item.quantity * item.unitPrice * (1 - item.discount / 100);
      totalHT += lineTotal;
      return {
        ...item,
        totalPrice: lineTotal
      };
    });

    const tvaAmount = totalHT * (data.tvaRate / 100);
    const totalTTC = totalHT + tvaAmount;

    // Generate reference DEV-YYYYMMDD-XXX
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const countToday = await prisma.quotation.count({
      where: {
        createdAt: {
          gte: new Date(today.setHours(0, 0, 0, 0)),
          lt: new Date(today.setHours(23, 59, 59, 999))
        }
      }
    });
    const reference = `DEV-${dateStr}-${String(countToday + 1).padStart(3, '0')}`;

    const quotation = await prisma.quotation.create({
      data: {
        reference,
        customerId: data.customerId,
        userId,
        status: QuotationStatus.DRAFT,
        validUntil: data.validUntil,
        currency: data.currency,
        totalHT,
        tvaRate: data.tvaRate,
        tvaAmount,
        totalTTC,
        notes: data.notes,
        items: {
          create: itemsWithTotals
        }
      }
    });

    revalidatePath('/dashboard/quotations');
    return { success: true, id: quotation.id };
  } catch (error) {
    console.error('Create quotation error:', error);
    return { error: 'Erreur lors de la création du devis.' };
  }
}

export async function updateQuotationStatus(id: string, status: QuotationStatus) {
  try {
    await requireAuth();
    await prisma.quotation.update({
      where: { id },
      data: { status }
    });
    revalidatePath('/dashboard/quotations');
    revalidatePath(`/dashboard/quotations/${id}`);
    return { success: true };
  } catch (error) {
    return { error: 'Erreur lors de la mise à jour du statut.' };
  }
}

export async function convertToOrder(quotationId: string) {
  try {
    const user = await requireAuth();
    const userId = user.id;

    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: { items: true }
    });

    if (!quotation) throw new Error('Quotation not found');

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

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          reference,
          customerId: quotation.customerId,
          userId,
          quotationId: quotation.id,
          status: 'PENDING',
          currency: quotation.currency,
          totalHT: quotation.totalHT,
          tvaRate: quotation.tvaRate,
          tvaAmount: quotation.tvaAmount,
          totalTTC: quotation.totalTTC,
          items: {
            create: quotation.items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              discount: item.discount,
              totalPrice: item.totalPrice
            }))
          }
        }
      });

      await tx.quotation.update({
        where: { id: quotationId },
        data: { status: 'ACCEPTED' }
      });

      return newOrder;
    });

    revalidatePath('/dashboard/quotations');
    revalidatePath('/dashboard/orders');
    return { success: true, id: order.id };
  } catch (error) {
    console.error('Convert to order error:', error);
    return { error: 'Erreur lors de la conversion en commande.' };
  }
}
