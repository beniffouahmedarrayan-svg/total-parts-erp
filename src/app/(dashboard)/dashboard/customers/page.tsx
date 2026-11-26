import { getCustomers } from '@/features/customers/actions';
import CustomersClient from './CustomersClient';

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q || '';
  const customers = await getCustomers(query);

  const serialized = customers.map((c) => ({
    id: c.id,
    companyName: c.companyName,
    contactName: c.contactName,
    email: c.email,
    phone: c.phone,
    city: c.city,
    ice: c.ice,
  }));

  return <CustomersClient customers={serialized} initialQuery={query} />;
}
