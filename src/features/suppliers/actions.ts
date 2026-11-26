'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { Currency } from '@/lib/enums';;
import { requireRole } from '@/lib/auth';

const supplierSchema = z.object({
  name: z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères' }),
  contactName: z.string().optional(),
  email: z.string().email({ message: 'Email invalide' }).optional().or(z.literal('')),
  phone: z.string().optional(),
  country: z.string().min(2, { message: 'Le pays est requis' }),
  currency: z.nativeEnum(Currency).default(Currency.MAD),
  paymentTerms: z.string().optional(),
});

export async function getSuppliers(search?: string) {
  return prisma.supplier.findMany({
    where: search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { contactName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ]
    } : undefined,
    include: {
      _count: {
        select: { products: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function getSupplierById(id: string) {
  return prisma.supplier.findUnique({
    where: { id },
    include: {
      products: true,
    }
  });
}

export async function createSupplier(formData: FormData) {
  try {
    await requireRole(['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN']);
    const data = {
      name: formData.get('name') as string,
      contactName: formData.get('contactName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      country: formData.get('country') as string,
      currency: (formData.get('currency') as Currency) || Currency.MAD,
      paymentTerms: formData.get('paymentTerms') as string,
    };

    const validated = supplierSchema.parse(data);

    await prisma.supplier.create({
      data: validated
    });

    revalidatePath('/dashboard/suppliers');
    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.errors[0].message };
    }
    return { error: 'Erreur lors de la création du fournisseur.' };
  }
}

export async function updateSupplier(id: string, formData: FormData) {
  try {
    await requireRole(['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN']);
    const data = {
      name: formData.get('name') as string,
      contactName: formData.get('contactName') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      country: formData.get('country') as string,
      currency: formData.get('currency') as Currency,
      paymentTerms: formData.get('paymentTerms') as string,
    };

    const validated = supplierSchema.parse(data);

    await prisma.supplier.update({
      where: { id },
      data: validated
    });

    revalidatePath('/dashboard/suppliers');
    revalidatePath(`/dashboard/suppliers/${id}`);
    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.errors[0].message };
    }
    return { error: 'Erreur lors de la mise à jour du fournisseur.' };
  }
}

export async function deleteSupplier(id: string) {
  try {
    await requireRole(['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN']);
    await prisma.supplier.delete({
      where: { id }
    });
    revalidatePath('/dashboard/suppliers');
    return { success: true };
  } catch (error) {
    return { error: 'Erreur lors de la suppression du fournisseur. Vérifiez s\'il est lié à des produits.' };
  }
}
