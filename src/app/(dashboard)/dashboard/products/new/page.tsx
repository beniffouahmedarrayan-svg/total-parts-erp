import { getCategories } from '@/features/categories/actions';
import { getSuppliers } from '@/features/suppliers/actions';
import { createProduct } from '@/features/products/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
  const [categories, suppliers] = await Promise.all([
    getCategories(),
    getSuppliers()
  ]);

  async function handleSubmit(formData: FormData) {
    'use server';
    const res = await createProduct(formData);
    if (res.success) {
      redirect('/dashboard/products');
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Nouveau Produit</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informations du produit</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nom du produit *</Label>
                <Input id="name" name="name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU (Référence interne) *</Label>
                <Input id="sku" name="sku" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="oemReference">Référence OEM (Constructeur)</Label>
                <Input id="oemReference" name="oemReference" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="categoryId">Catégorie *</Label>
                <Select id="categoryId" name="categoryId" required>
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplierId">Fournisseur *</Label>
                <Select id="supplierId" name="supplierId" required>
                  <option value="">Sélectionner un fournisseur</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unité</Label>
                <Select id="unit" name="unit">
                  <option value="pcs">Pièce (pcs)</option>
                  <option value="kg">Kilogramme (kg)</option>
                  <option value="L">Litre (L)</option>
                  <option value="m">Mètre (m)</option>
                </Select>
              </div>
            </div>

            <hr className="my-4" />
            <h3 className="font-semibold text-lg mb-4">Prix et Stock</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="purchasePrice">Prix d'achat unitaire (HT) *</Label>
                <Input id="purchasePrice" name="purchasePrice" type="number" step="0.01" min="0" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sellingPrice">Prix de vente unitaire (HT) *</Label>
                <Input id="sellingPrice" name="sellingPrice" type="number" step="0.01" min="0" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Stock initial *</Label>
                <Input id="quantity" name="quantity" type="number" min="0" defaultValue="0" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minStock">Seuil d'alerte (Stock minimum) *</Label>
                <Input id="minStock" name="minStock" type="number" min="0" defaultValue="5" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Emplacement (Rayon/Étagère)</Label>
                <Input id="location" name="location" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Poids (kg)</Label>
                <Input id="weight" name="weight" type="number" step="0.01" min="0" />
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-6">
              <Button type="submit">Enregistrer le produit</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
