'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { Currency } from '@/lib/enums';;
import { requireRole } from '@/lib/auth';

const customerSchema = z.object({
  companyName: z.string().min(2, { message: 'Le nom de la société doit contenir au moins 2 caractères' }),
  contactName: z.string().optional(),
  email: z.string().email({ message: 'Email invalide' }),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().default('Maroc'),
  ice: z.string().optional(),
  currency: z.nativeEnum(Currency).default(Currency.MAD),
});

export async function getCustomers(search?: string) {
  return prisma.customer.findMany({
    where: search ? {
      OR: [
        { companyName: { contains: search, mode: 'insensitive' } },
        { contactName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { ice: { contains: search, mode: 'insensitive' } },
      ]
    } : undefined,
    include: {
      _count: {
        select: { orders: true, quotations: true, invoices: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function getCustomerById(id: string) {
  return prisma.customer.findUnique({
    where: { id },
    include: {
      orders: { take: 5, orderBy: { createdAt: 'desc' } },
      quotations: { take: 5, orderBy: { createdAt: 'desc' } },
      invoices: { take: 5, orderBy: { createdAt: 'desc' } },
    }
  });
}

export async function createCustomer(formData: FormData) {
  try {
    await requireRole(['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN']);
    const data = {
      companyName: formData.get('companyName') as string,
      contactName: formData.get('contactName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      address: formData.get('address') as string,
      city: formData.get('city') as string,
      country: formData.get('country') as string || 'Maroc',
      ice: formData.get('ice') as string,
      currency: (formData.get('currency') as Currency) || Currency.MAD,
    };

    const validated = customerSchema.parse(data);

    await prisma.customer.create({
      data: validated
    });

    revalidatePath('/dashboard/customers');
    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.errors[0].message };
    }
    return { error: 'Erreur lors de la création du client.' };
  }
}

export async function updateCustomer(id: string, formData: FormData) {
  try {
    await requireRole(['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN']);
    const data = {
      companyName: formData.get('companyName') as string,
      contactName: formData.get('contactName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      address: formData.get('address') as string,
      city: formData.get('city') as string,
      country: formData.get('country') as string,
      ice: formData.get('ice') as string,
      currency: formData.get('currency') as Currency,
    };

    const validated = customerSchema.parse(data);

    await prisma.customer.update({
      where: { id },
      data: validated
    });

    revalidatePath('/dashboard/customers');
    revalidatePath(`/dashboard/customers/${id}`);
    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.errors[0].message };
    }
    return { error: 'Erreur lors de la mise à jour du client.' };
  }
}

export async function deleteCustomer(id: string) {
  try {
    await requireRole(['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN']);
    await prisma.customer.delete({
      where: { id }
    });
    revalidatePath('/dashboard/customers');
    return { success: true };
  } catch (error) {
    return { error: 'Erreur lors de la suppression. Des documents sont peut-être liés à ce client.' };
  }
}
