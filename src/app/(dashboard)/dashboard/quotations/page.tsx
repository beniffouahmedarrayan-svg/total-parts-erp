import { getQuotations } from '@/features/quotations/actions';
import QuotationsClient from './QuotationsClient';

export default async function QuotationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q || '';
  const quotations = await getQuotations(query);

  const serialized = quotations.map((q) => ({
    id: q.id,
    reference: q.reference,
    status: q.status,
    totalTTC: Number(q.totalTTC),
    currency: q.currency,
    createdAt: q.createdAt.toISOString(),
    validUntil: q.validUntil ? q.validUntil.toISOString() : null,
    customer: { companyName: q.customer.companyName },
  }));

  return <QuotationsClient quotations={serialized} initialQuery={query} />;
}
