'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { Currency } from '@/lib/enums';;
import { requireRole } from '@/lib/auth';

const productSchema = z.object({
  name: z.string().min(2),
  sku: z.string().min(2),
  categoryId: z.string().uuid(),
  supplierId: z.string().uuid(),
  purchasePrice: z.coerce.number().positive(),
  sellingPrice: z.coerce.number().positive(),
  quantity: z.coerce.number().int().nonnegative(),
  minStock: z.coerce.number().int().nonnegative(),
  oemReference: z.string().optional(),
  unit: z.string().optional(),
  location: z.string().optional(),
  weight: z.preprocess((value) => value === '' ? undefined : value, z.coerce.number().nonnegative().optional()),
});

export async function getProducts(search?: string) {
  const products = await prisma.product.findMany({
    where: search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { oemReference: { contains: search, mode: 'insensitive' } },
      ]
    } : undefined,
    include: {
      category: true,
      supplier: true,
    },
    orderBy: { createdAt: 'desc' }
  });

  return products.map(p => ({
    ...p,
    purchasePrice: p.purchasePrice ? Number(p.purchasePrice) : 0,
    sellingPrice: p.sellingPrice ? Number(p.sellingPrice) : 0,
    weight: p.weight ? Number(p.weight) : null,
  }));
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      supplier: true,
    },
  });

  if (!product) return null;

  return {
    ...product,
    purchasePrice: product.purchasePrice ? Number(product.purchasePrice) : 0,
    sellingPrice: product.sellingPrice ? Number(product.sellingPrice) : 0,
    weight: product.weight ? Number(product.weight) : null,
  };
}

export async function createProduct(formData: FormData) {
  try {
    await requireRole(['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN']);
    
    const data = {
      name: formData.get('name') as string,
      sku: formData.get('sku') as string,
      categoryId: formData.get('categoryId') as string,
      supplierId: formData.get('supplierId') as string,
      purchasePrice: formData.get('purchasePrice'),
      sellingPrice: formData.get('sellingPrice'),
      quantity: formData.get('quantity'),
      minStock: formData.get('minStock'),
      oemReference: formData.get('oemReference') as string,
      unit: formData.get('unit') as string,
      location: formData.get('location') as string,
      weight: formData.get('weight') as string,
    };

    const validated = productSchema.parse(data);

    await prisma.product.create({
      data: {
        ...validated,
        currency: Currency.MAD, // Default to MAD for now
      }
    });

    revalidatePath('/dashboard/products');
    return { success: true };
  } catch (error) {
    return { error: 'Erreur lors de la création du produit.' };
  }
}

export async function updateProduct(id: string, formData: FormData) {
  try {
    await requireRole(['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN']);

    const validated = productSchema.parse({
      name: formData.get('name') as string,
      sku: formData.get('sku') as string,
      categoryId: formData.get('categoryId') as string,
      supplierId: formData.get('supplierId') as string,
      purchasePrice: formData.get('purchasePrice'),
      sellingPrice: formData.get('sellingPrice'),
      quantity: formData.get('quantity'),
      minStock: formData.get('minStock'),
      oemReference: formData.get('oemReference') as string,
      unit: formData.get('unit') as string,
      location: formData.get('location') as string,
      weight: formData.get('weight') as string,
    });

    await prisma.product.update({
      where: { id },
      data: validated,
    });

    revalidatePath('/dashboard/products');
    revalidatePath(`/dashboard/products/${id}/edit`);
    return { success: true };
  } catch (error) {
    return { error: 'Erreur lors de la mise a jour du produit.' };
  }
}

export async function deleteProduct(id: string) {
  try {
    await requireRole(['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN']);
    await prisma.product.delete({ where: { id } });
    revalidatePath('/dashboard/products');
    return { success: true };
  } catch (error) {
    return { error: 'Impossible de supprimer ce produit car il est lie a des documents.' };
  }
}
