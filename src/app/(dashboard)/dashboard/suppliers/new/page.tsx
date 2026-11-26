import { createSupplier } from '@/features/suppliers/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function NewSupplierPage() {
  async function handleSubmit(formData: FormData) {
    'use server';
    const res = await createSupplier(formData);
    if (res.success) {
      redirect('/dashboard/suppliers');
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Nouveau Fournisseur</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Détails du fournisseur</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de l'entreprise *</Label>
                <Input id="name" name="name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactName">Nom du contact</Label>
                <Input id="contactName" name="contactName" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input id="phone" name="phone" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Pays *</Label>
                <Input id="country" name="country" required defaultValue="Maroc" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Devise de facturation *</Label>
                <Select id="currency" name="currency" required defaultValue="MAD">
                  <option value="MAD">MAD (Dirham Marocain)</option>
                  <option value="EUR">EUR (Euro)</option>
                  <option value="USD">USD (Dollar US)</option>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="paymentTerms">Conditions de paiement</Label>
              <Textarea id="paymentTerms" name="paymentTerms" placeholder="Ex: Paiement à 30 jours, virement bancaire..." />
            </div>

            <div className="flex justify-end gap-4 pt-6">
              <Button type="submit">Enregistrer le fournisseur</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
