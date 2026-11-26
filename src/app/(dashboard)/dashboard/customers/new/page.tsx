import { createCustomer } from '@/features/customers/actions';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function NewCustomerPage() {
  async function handleSubmit(formData: FormData) {
    'use server';
    const res = await createCustomer(formData);
    if (res.success) {
      redirect('/dashboard/customers');
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Nouveau Client B2B</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informations de l'entreprise</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="companyName">Nom de la société *</Label>
                <Input id="companyName" name="companyName" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ice">ICE (Identifiant Commun de l'Entreprise)</Label>
                <Input id="ice" name="ice" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactName">Nom du contact principal</Label>
                <Input id="contactName" name="contactName" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email de contact *</Label>
                <Input id="email" name="email" type="email" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input id="phone" name="phone" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Devise par défaut</Label>
                <Select id="currency" name="currency" defaultValue="MAD">
                  <option value="MAD">MAD (Dirham)</option>
                  <option value="EUR">EUR (Euro)</option>
                  <option value="USD">USD (Dollar)</option>
                </Select>
              </div>
            </div>
            
            <hr className="my-6 border-gray-200 dark:border-gray-800" />
            <h3 className="font-semibold text-lg mb-4">Adresse</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Adresse complète</Label>
                <Input id="address" name="address" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Ville</Label>
                <Input id="city" name="city" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Pays</Label>
                <Input id="country" name="country" defaultValue="Maroc" />
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-6 border-t mt-6 border-gray-200 dark:border-gray-800">
              <a href="/dashboard/customers" className={buttonVariants({ variant: "outline" })}>
                Annuler
              </a>
              <Button type="submit">Enregistrer le client</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
