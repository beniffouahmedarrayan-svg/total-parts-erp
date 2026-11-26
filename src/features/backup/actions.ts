'use server';

import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

export async function getBackups() {
  const userRole = (await headers()).get('x-user-role');
  if (userRole !== 'SUPER_ADMIN') {
    throw new Error('Unauthorized');
  }

  return prisma.backup.findMany({
    orderBy: { createdAt: 'desc' }
  });
}

export async function createBackupRecord(filename: string, size: number) {
  const userId = (await headers()).get('x-user-id');
  if (!userId) throw new Error('Unauthorized');

  const userRole = (await headers()).get('x-user-role');
  if (userRole !== 'SUPER_ADMIN') throw new Error('Unauthorized');

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    
    await prisma.backup.create({
      data: {
        filename,
        size,
        status: 'COMPLETED',
        createdBy: user?.name || 'Admin',
      }
    });
    return { success: true };
  } catch (error) {
    console.error('Failed to record backup:', error);
    return { success: false };
  }
}
