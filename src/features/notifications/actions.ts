'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';

export async function getNotifications() {
  const userId = (await headers()).get('x-user-id');
  if (!userId) return [];

  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

export async function markAsRead(id: string) {
  const userId = (await headers()).get('x-user-id');
  if (!userId) return { error: 'Unauthorized' };

  try {
    await prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true }
    });
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    return { error: 'Erreur lors de la mise à jour.' };
  }
}

export async function markAllAsRead() {
  const userId = (await headers()).get('x-user-id');
  if (!userId) return { error: 'Unauthorized' };

  try {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true }
    });
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    return { error: 'Erreur lors de la mise à jour.' };
  }
}

export async function createNotification(userId: string, type: string, title: string, message: string) {
  try {
    await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
      }
    });
    return { success: true };
  } catch (error) {
    console.error('Create notification error:', error);
    return { error: 'Erreur.' };
  }
}
