import { getDashboardStats } from '@/features/dashboard/actions';
import DashboardClient from './DashboardClient';

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  // Serialize Decimal values for client component
  const serializedStats = {
    metrics: stats.metrics,
    recentOrders: stats.recentOrders.map((order) => ({
      id: order.id,
      reference: order.reference,
      status: order.status,
      totalTTC: Number(order.totalTTC),
      currency: order.currency,
      createdAt: order.createdAt.toISOString(),
      customer: {
        companyName: order.customer.companyName,
      },
    })),
    charts: {
      monthlyRevenue: stats.charts.monthlyRevenue,
      categoryData: stats.charts.categoryData,
    },
  };

  return <DashboardClient stats={serializedStats} />;
}
