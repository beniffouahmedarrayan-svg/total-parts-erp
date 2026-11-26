'use server';

import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

export async function getAuditLogs(filters?: { entity?: string; userId?: string; dateFrom?: Date; dateTo?: Date }) {
  const userRole = (await headers()).get('x-user-role');
  if (userRole !== 'SUPER_ADMIN') {
    throw new Error('Unauthorized');
  }

  const where: any = {};
  
  if (filters?.entity) where.entity = filters.entity;
  if (filters?.userId) where.userId = filters.userId;
  
  if (filters?.dateFrom || filters?.dateTo) {
    where.createdAt = {};
    if (filters.dateFrom) where.createdAt.gte = filters.dateFrom;
    if (filters.dateTo) where.createdAt.lte = filters.dateTo;
  }

  return prisma.auditLog.findMany({
    where,
    include: {
      user: { select: { name: true, email: true } }
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

export async function createAuditLog(
  userId: string,
  action: string,
  entity: string,
  entityId: string,
  oldValue?: string,
  newValue?: string
) {
  try {
    const ipAddress = (await headers()).get('x-forwarded-for') || 'unknown';
    
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        oldValue,
        newValue,
        ipAddress,
      }
    });
    return { success: true };
  } catch (error) {
    console.error('Failed to create audit log:', error);
    // Don't throw, we don't want audit logging to break main flows
    return { success: false };
  }
}
