'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { InvoiceStatus, Currency } from '@/lib/enums';;
import { requireAuth } from '@/lib/auth';

export async function getInvoices(search?: string) {
  return prisma.invoice.findMany({
    where: search ? {
      OR: [
        { reference: { contains: search, mode: 'insensitive' } },
        { customer: { companyName: { contains: search, mode: 'insensitive' } } },
      ]
    } : undefined,
    include: {
      customer: true,
      order: {
        include: {
          customer: true,
        }
      },
      payments: true,
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function getInvoiceById(id: string) {
  return prisma.invoice.findUnique({
    where: { id },
    include: {
      customer: true,
      order: {
        include: {
          items: {
            include: {
              product: true,
            }
          }
        }
      },
      payments: true,
    }
  });
}

export async function createInvoice(orderId: string, dueDateStr?: string) {
  try {
    await requireAuth();
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order) throw new Error('Order not found');

    // Check if invoice already exists for this order
    const existingInvoice = await prisma.invoice.findFirst({
      where: { orderId }
    });
    
    if (existingInvoice) return { success: true, id: existingInvoice.id };

    // Generate reference FAC-YYYYMMDD-XXX
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const countToday = await prisma.invoice.count({
      where: {
        createdAt: {
          gte: new Date(today.setHours(0, 0, 0, 0)),
          lt: new Date(today.setHours(23, 59, 59, 999))
        }
      }
    });
    const reference = `FAC-${dateStr}-${String(countToday + 1).padStart(3, '0')}`;

    const dueDate = dueDateStr ? new Date(dueDateStr) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // Default 30 days

    const invoice = await prisma.invoice.create({
      data: {
        reference,
        orderId: order.id,
        customerId: order.customerId,
        status: InvoiceStatus.SENT,
        currency: order.currency,
        totalHT: order.totalHT,
        tvaRate: order.tvaRate,
        tvaAmount: order.tvaAmount,
        totalTTC: order.totalTTC,
        dueDate,
      }
    });

    revalidatePath('/dashboard/invoices');
    revalidatePath(`/dashboard/orders/${orderId}`);
    return { success: true, id: invoice.id };
  } catch (error) {
    console.error('Create invoice error:', error);
    return { error: 'Erreur lors de la création de la facture.' };
  }
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus) {
  try {
    await requireAuth();
    const data: any = { status };
    if (status === InvoiceStatus.PAID) {
      data.paidAt = new Date();
    }
    
    await prisma.invoice.update({
      where: { id },
      data
    });
    
    revalidatePath('/dashboard/invoices');
    revalidatePath(`/dashboard/invoices/${id}`);
    return { success: true };
  } catch (error) {
    return { error: 'Erreur lors de la mise à jour du statut.' };
  }
}

export async function addPayment(invoiceId: string, amount: number, method: string, reference?: string) {
  try {
    await requireAuth();
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { payments: true }
    });

    if (!invoice) throw new Error('Invoice not found');

    await prisma.$transaction(async (tx) => {
      await tx.payment.create({
        data: {
          invoiceId,
          amount,
          currency: invoice.currency,
          method,
          reference,
        }
      });

      const totalPaid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0) + amount;
      
      if (totalPaid >= Number(invoice.totalTTC)) {
        await tx.invoice.update({
          where: { id: invoiceId },
          data: { status: InvoiceStatus.PAID, paidAt: new Date() }
        });
      }
    });

    revalidatePath('/dashboard/invoices');
    revalidatePath(`/dashboard/invoices/${invoiceId}`);
    return { success: true };
  } catch (error) {
    console.error('Add payment error:', error);
    return { error: 'Erreur lors de l\'ajout du paiement.' };
  }
}
