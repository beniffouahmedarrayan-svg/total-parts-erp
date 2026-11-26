'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trash2, Plus } from 'lucide-react';
import { createQuotation } from '@/features/quotations/actions';
import { getCustomers } from '@/features/customers/actions';
import { getProducts } from '@/features/products/actions';
import { calculateTotals, formatCurrency } from '@/lib/pdf';

export default function NewQuotationPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [customerId, setCustomerId] = useState('');
  const [currency, setCurrency] = useState('MAD');
  const [tvaRate, setTvaRate] = useState(20);
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ productId: '', quantity: 1, unitPrice: 0, discount: 0 }]);

  useEffect(() => {
    Promise.all([getCustomers(), getProducts()]).then(([c, p]) => {
      setCustomers(c);
      setProducts(p);
      setLoading(false);
    });
  }, []);

  const handleProductChange = (index: number, productId: string) => {
    const product = products.find(p => p.id === productId);
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      productId,
      unitPrice: product ? Number(product.sellingPrice) : 0,
    };
    setItems(newItems);
  };

  const updateItem = (index: number, field: string, value: number) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    setItems(newItems);
  };

  const addItem = () => setItems([...items, { productId: '', quantity: 1, unitPrice: 0, discount: 0 }]);
  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const totals = calculateTotals(items, tvaRate);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || items.some(i => !i.productId)) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    const res = await createQuotation({
      customerId,
      items: items.map(i => ({ ...i, quantity: Number(i.quantity) })),
      tvaRate,
      currency: currency as any,
      validUntil: new Date(validUntil),
      notes,
    });

    if (res.success) {
      router.push(`/dashboard/quotations/${res.id}`);
    } else {
      alert(res.error);
    }
  };

  if (loading) return <div>Chargement...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Créer un Devis</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Informations Générales</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Client *</Label>
              <Select value={customerId} onChange={e => setCustomerId(e.target.value)} required>
                <option value="">Sélectionner un client</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.companyName}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date de validité *</Label>
              <Input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Devise</Label>
              <Select value={currency} onChange={e => setCurrency(e.target.value)}>
                <option value="MAD">MAD (Dirham)</option>
                <option value="EUR">EUR (Euro)</option>
                <option value="USD">USD (Dollar)</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Taux de TVA (%)</Label>
              <Select value={tvaRate} onChange={e => setTvaRate(Number(e.target.value))}>
                <option value="20">20%</option>
                <option value="14">14%</option>
                <option value="10">10%</option>
                <option value="7">7%</option>
                <option value="0">0% (Exonéré)</option>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Articles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-4 items-end bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <div className="flex-1 space-y-2">
                    <Label>Produit *</Label>
                    <Select value={item.productId} onChange={e => handleProductChange(index, e.target.value)} required>
                      <option value="">Sélectionner un produit</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                    </Select>
                  </div>
                  <div className="w-24 space-y-2">
                    <Label>Qté *</Label>
                    <Input type="number" min="1" value={item.quantity} onChange={e => updateItem(index, 'quantity', Number(e.target.value))} required />
                  </div>
                  <div className="w-32 space-y-2">
                    <Label>Prix U. HT *</Label>
                    <Input type="number" step="0.01" min="0" value={item.unitPrice} onChange={e => updateItem(index, 'unitPrice', Number(e.target.value))} required />
                  </div>
                  <div className="w-24 space-y-2">
                    <Label>Remise %</Label>
                    <Input type="number" min="0" max="100" value={item.discount} onChange={e => updateItem(index, 'discount', Number(e.target.value))} />
                  </div>
                  <Button type="button" variant="destructive" size="icon" onClick={() => removeItem(index)} disabled={items.length === 1}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addItem} className="w-full">
                <Plus className="mr-2 h-4 w-4" /> Ajouter une ligne
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-8 justify-between">
              <div className="flex-1 space-y-2">
                <Label>Notes / Conditions</Label>
                <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Conditions de paiement, délai de livraison..." className="h-32" />
              </div>
              <div className="w-full md:w-64 space-y-3 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <div className="flex justify-between">
                  <span className="text-gray-500">Total HT</span>
                  <span className="font-medium">{formatCurrency(totals.totalHT, currency as any)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">TVA ({tvaRate}%)</span>
                  <span className="font-medium">{formatCurrency(totals.tvaAmount, currency as any)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between font-bold text-lg">
                  <span>Total TTC</span>
                  <span className="text-blue-600 dark:text-blue-400">{formatCurrency(totals.totalTTC, currency as any)}</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <Button type="submit" size="lg">Enregistrer le devis</Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
