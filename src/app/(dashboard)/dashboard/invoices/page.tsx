import { getInvoices } from '@/features/invoices/actions';
import InvoicesClient from './InvoicesClient';

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q || '';
  const invoices = await getInvoices(query);

  const serialized = invoices.map((i) => ({
    id: i.id,
    reference: i.reference,
    status: i.status,
    totalTTC: Number(i.totalTTC),
    totalPaid: i.payments ? i.payments.reduce((sum: number, p: any) => sum + Number(p.amount), 0) : 0,
    currency: i.currency,
    dueDate: i.dueDate ? i.dueDate.toISOString() : null,
    createdAt: i.createdAt.toISOString(),
    // Prefer the direct customer relation, fall back to order's customer
    customer: i.customer
      ? { companyName: i.customer.companyName }
      : i.order?.customer
        ? { companyName: (i.order as any).customer.companyName }
        : null,
    order: i.order ? { reference: i.order.reference } : null,
  }));

  return <InvoicesClient invoices={serialized} initialQuery={query} />;
}
