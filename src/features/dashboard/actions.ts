'use server';

import { prisma } from '@/lib/prisma';

export async function getDashboardStats() {
  const [
    productsCount,
    ordersCount,
    customersCount,
    lowStockCount,
    recentOrders,
    paidInvoices
  ] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.customer.count(),
    prisma.product.count({ where: { quantity: { lte: prisma.product.fields.minStock } } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { customer: true }
    }),
    prisma.invoice.findMany({
      where: { status: 'PAID' },
      select: { totalHT: true, createdAt: true }
    })
  ]);

  // Calculate total revenue
  const totalRevenue = paidInvoices.reduce((sum, inv) => sum + Number(inv.totalHT), 0);

  // Calculate monthly revenue for chart (last 6 months)
  const monthlyRevenue = [];
  const today = new Date();
  
  for (let i = 5; i >= 0; i--) {
    const month = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const nextMonth = new Date(today.getFullYear(), today.getMonth() - i + 1, 1);
    
    const monthInvoices = paidInvoices.filter(inv => 
      inv.createdAt >= month && inv.createdAt < nextMonth
    );
    
    const revenue = monthInvoices.reduce((sum, inv) => sum + Number(inv.totalHT), 0);
    
    monthlyRevenue.push({
      name: month.toLocaleDateString('fr-FR', { month: 'short' }),
      revenue
    });
  }

  // Category distribution for chart
  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } }
  });
  
  const categoryData = categories
    .map(c => ({ name: c.name, value: c._count.products }))
    .filter(c => c.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return {
    metrics: {
      revenue: totalRevenue,
      orders: ordersCount,
      customers: customersCount,
      lowStock: lowStockCount,
      products: productsCount
    },
    recentOrders,
    charts: {
      monthlyRevenue,
      categoryData
    }
  };
}
