import { notFound, redirect } from 'next/navigation';
import { getCustomerById, updateCustomer } from '@/features/customers/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

export const dynamic = 'force-dynamic';

export default async function EditCustomerPage({ params }: PageProps<'/dashboard/customers/[id]/edit'>) {
  const { id } = await params;
  const customer = await getCustomerById(id);
  if (!customer) notFound();

  async function handleSubmit(formData: FormData) {
    'use server';
    const res = await updateCustomer(id, formData);
    if (res.success) redirect('/dashboard/customers');
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Modifier le client</h1>
      <Card>
        <CardHeader><CardTitle>{customer.companyName}</CardTitle></CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="companyName">Société *</Label>
                <Input id="companyName" name="companyName" defaultValue={customer.companyName} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ice">ICE</Label>
                <Input id="ice" name="ice" defaultValue={customer.ice || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactName">Contact</Label>
                <Input id="contactName" name="contactName" defaultValue={customer.contactName || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input id="email" name="email" type="email" defaultValue={customer.email} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input id="phone" name="phone" defaultValue={customer.phone || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Devise</Label>
                <Select id="currency" name="currency" defaultValue={customer.currency}>
                  <option value="MAD">MAD</option>
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Adresse</Label>
                <Input id="address" name="address" defaultValue={customer.address || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Ville</Label>
                <Input id="city" name="city" defaultValue={customer.city || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Pays</Label>
                <Input id="country" name="country" defaultValue={customer.country || 'Maroc'} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit">Enregistrer</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
