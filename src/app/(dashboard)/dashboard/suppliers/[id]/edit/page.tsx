import { notFound, redirect } from 'next/navigation';
import { getSupplierById, updateSupplier } from '@/features/suppliers/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

export const dynamic = 'force-dynamic';

export default async function EditSupplierPage({ params }: PageProps<'/dashboard/suppliers/[id]/edit'>) {
  const { id } = await params;
  const supplier = await getSupplierById(id);
  if (!supplier) notFound();

  async function handleSubmit(formData: FormData) {
    'use server';
    const res = await updateSupplier(id, formData);
    if (res.success) redirect('/dashboard/suppliers');
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Modifier le fournisseur</h1>
      <Card>
        <CardHeader><CardTitle>{supplier.name}</CardTitle></CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nom *</Label>
                <Input id="name" name="name" defaultValue={supplier.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactName">Contact</Label>
                <Input id="contactName" name="contactName" defaultValue={supplier.contactName || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={supplier.email || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input id="phone" name="phone" defaultValue={supplier.phone || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Pays *</Label>
                <Input id="country" name="country" defaultValue={supplier.country} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Devise *</Label>
                <Select id="currency" name="currency" defaultValue={supplier.currency} required>
                  <option value="MAD">MAD</option>
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentTerms">Conditions de paiement</Label>
              <Textarea id="paymentTerms" name="paymentTerms" defaultValue={supplier.paymentTerms || ''} />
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
