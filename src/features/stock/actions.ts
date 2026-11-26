'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { StockMovementType } from '@/lib/enums';;
import { requireRole } from '@/lib/auth';

export async function getStockMovements() {
  return prisma.stockMovement.findMany({
    include: {
      product: true,
      user: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

export async function addStockMovement(productId: string, type: StockMovementType, quantity: number, reason: string) {
  try {
    const user = await requireRole(['SUPER_ADMIN', 'COMMERCIAL', 'LOGISTICIEN']);
    if (quantity < 0) throw new Error('Invalid quantity');

    await prisma.$transaction(async (tx) => {
      // Create the movement record
      await tx.stockMovement.create({
        data: {
          productId,
          type,
          quantity,
          reason,
          userId: user.id,
        }
      });

      // Update product quantity
      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product) throw new Error('Product not found');

      let newQuantity = product.quantity;
      if (type === 'IN') newQuantity += quantity;
      else if (type === 'OUT') newQuantity -= quantity;
      else if (type === 'ADJUSTMENT' || type === 'INVENTORY') newQuantity = quantity; // Using quantity as the new absolute value for adjustments

      if (newQuantity < 0) throw new Error('Insufficient stock');

      await tx.product.update({
        where: { id: productId },
        data: { quantity: newQuantity }
      });
    });

    revalidatePath('/dashboard/stock');
    return { success: true };
  } catch (error) {
    console.error('Stock movement error:', error);
    return { error: 'Erreur lors du mouvement de stock.' };
  }
}
