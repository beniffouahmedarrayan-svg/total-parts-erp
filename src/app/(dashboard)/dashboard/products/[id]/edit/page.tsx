import { notFound, redirect } from 'next/navigation';
import { getCategories } from '@/features/categories/actions';
import { getProductById, updateProduct } from '@/features/products/actions';
import { getSuppliers } from '@/features/suppliers/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

export const dynamic = 'force-dynamic';

export default async function EditProductPage({ params }: PageProps<'/dashboard/products/[id]/edit'>) {
  const { id } = await params;
  const [product, categories, suppliers] = await Promise.all([
    getProductById(id),
    getCategories(),
    getSuppliers(),
  ]);

  if (!product) notFound();

  async function handleSubmit(formData: FormData) {
    'use server';
    const res = await updateProduct(id, formData);
    if (res.success) redirect('/dashboard/products');
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Modifier le produit</h1>
      <Card>
        <CardHeader>
          <CardTitle>{product.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nom du produit *</Label>
                <Input id="name" name="name" defaultValue={product.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU *</Label>
                <Input id="sku" name="sku" defaultValue={product.sku} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="oemReference">Référence OEM</Label>
                <Input id="oemReference" name="oemReference" defaultValue={product.oemReference || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="categoryId">Catégorie *</Label>
                <Select id="categoryId" name="categoryId" defaultValue={product.categoryId} required>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplierId">Fournisseur *</Label>
                <Select id="supplierId" name="supplierId" defaultValue={product.supplierId} required>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unité</Label>
                <Select id="unit" name="unit" defaultValue={product.unit || 'pcs'}>
                  <option value="pcs">Pièce (pcs)</option>
                  <option value="kg">Kilogramme (kg)</option>
                  <option value="L">Litre (L)</option>
                  <option value="m">Mètre (m)</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="purchasePrice">Prix d'achat HT *</Label>
                <Input id="purchasePrice" name="purchasePrice" type="number" step="0.01" min="0" defaultValue={product.purchasePrice} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sellingPrice">Prix de vente HT *</Label>
                <Input id="sellingPrice" name="sellingPrice" type="number" step="0.01" min="0" defaultValue={product.sellingPrice} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Stock *</Label>
                <Input id="quantity" name="quantity" type="number" min="0" defaultValue={product.quantity} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minStock">Seuil d'alerte *</Label>
                <Input id="minStock" name="minStock" type="number" min="0" defaultValue={product.minStock} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Emplacement</Label>
                <Input id="location" name="location" defaultValue={product.location || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Poids (kg)</Label>
                <Input id="weight" name="weight" type="number" step="0.01" min="0" defaultValue={product.weight || ''} />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button type="submit">Enregistrer</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
