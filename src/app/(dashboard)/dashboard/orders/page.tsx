import { getOrders } from '@/features/orders/actions';
import OrdersClient from './OrdersClient';

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q || '';
  const orders = await getOrders(query);

  const serialized = orders.map((o) => ({
    id: o.id,
    reference: o.reference,
    status: o.status,
    totalTTC: Number(o.totalTTC),
    createdAt: o.createdAt.toISOString(),
    customer: { companyName: o.customer.companyName },
  }));

  return <OrdersClient orders={serialized} initialQuery={query} />;
}
