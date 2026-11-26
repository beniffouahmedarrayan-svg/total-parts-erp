import { getSuppliers } from '@/features/suppliers/actions';
import SuppliersClient from './SuppliersClient';

export default async function SuppliersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q || '';
  const suppliers = await getSuppliers(query);

  const serializedSuppliers = suppliers.map((s) => ({
    id: s.id,
    name: s.name,
    contactName: s.contactName,
    email: s.email,
    phone: s.phone,
    country: s.country,
    currency: s.currency,
  }));

  return <SuppliersClient suppliers={serializedSuppliers} initialQuery={query} />;
}
