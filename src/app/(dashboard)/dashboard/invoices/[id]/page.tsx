import { getInvoiceById, addPayment, updateInvoiceStatus } from '@/features/invoices/actions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { FileText, CreditCard, CheckCircle } from 'lucide-react';
import { notFound } from 'next/navigation';
import { STATUS_LABELS, STATUS_COLORS, formatCurrency, formatDate } from '@/lib/pdf';
import { InvoiceStatus } from '@/lib/enums';;

export const dynamic = 'force-dynamic';

export default async function InvoiceDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params;
  const invoice = await getInvoiceById(id);

  if (!invoice) {
    notFound();
  }

  async function handleAddPayment(formData: FormData) {
    'use server';
    const amount = Number(formData.get('amount'));
    const method = formData.get('method') as string;
    const reference = formData.get('reference') as string;
    await addPayment(invoice!.id, amount, method, reference);
  }

  const totalPaid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const remaining = Number(invoice.totalTTC) - totalPaid;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white flex items-center gap-3">
            Facture {invoice.reference}
            <Badge className={STATUS_COLORS[invoice.status]}>{STATUS_LABELS[invoice.status] || invoice.status}</Badge>
          </h1>
          <p className="text-gray-500">Créée le {formatDate(invoice.createdAt)} • Échéance le {formatDate(invoice.dueDate)}</p>
        </div>
        <div className="flex gap-2">
          <a href={`/api/pdf/invoice/${invoice.id}`} target="_blank" rel="noopener noreferrer">
            <Button variant="outline"><FileText className="mr-2 h-4 w-4" /> Imprimer / PDF</Button>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Détails de la Facture</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800 dark:text-gray-400">
                <tr>
                  <th className="px-6 py-3">Produit</th>
                  <th className="px-6 py-3 text-center">Quantité</th>
                  <th className="px-6 py-3 text-right">Prix Unitaire HT</th>
                  <th className="px-6 py-3 text-right">Total HT</th>
                </tr>
              </thead>
              <tbody>
                {invoice.order?.items.map((item) => (
                  <tr key={item.id} className="border-b dark:border-gray-800">
                    <td className="px-6 py-4">
                      <div className="font-medium">{item.product.name}</div>
                      <div className="text-xs text-gray-500">SKU: {item.product.sku}</div>
                    </td>
                    <td className="px-6 py-4 text-center">{item.quantity}</td>
                    <td className="px-6 py-4 text-right">{formatCurrency(Number(item.unitPrice), invoice.currency)}</td>
                    <td className="px-6 py-4 text-right font-medium">{formatCurrency(Number(item.totalPrice), invoice.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <CardContent className="pt-6 bg-gray-50 dark:bg-gray-800/50 flex justify-end">
            <div className="flex flex-col items-end space-y-2">
              <div className="flex justify-between w-64 text-gray-600">
                <span>Total HT:</span>
                <span>{formatCurrency(Number(invoice.totalHT), invoice.currency)}</span>
              </div>
              <div className="flex justify-between w-64 text-gray-600">
                <span>TVA ({Number(invoice.tvaRate)}%):</span>
                <span>{formatCurrency(Number(invoice.tvaAmount), invoice.currency)}</span>
              </div>
              <div className="flex justify-between w-64 text-lg font-bold border-t border-gray-200 dark:border-gray-700 pt-2 text-blue-600 dark:text-blue-400">
                <span>Total TTC:</span>
                <span>{formatCurrency(Number(invoice.totalTTC), invoice.currency)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Paiements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">Total facturé:</span>
                  <span className="font-medium">{formatCurrency(Number(invoice.totalTTC), invoice.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Déjà payé:</span>
                  <span className="font-medium text-green-600">{formatCurrency(totalPaid, invoice.currency)}</span>
                </div>
                <div className="flex justify-between font-bold border-t pt-2 border-gray-200">
                  <span>Reste à payer:</span>
                  <span className={remaining > 0 ? 'text-red-600' : 'text-green-600'}>
                    {formatCurrency(remaining, invoice.currency)}
                  </span>
                </div>

                {invoice.payments.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="text-sm font-semibold mb-2">Historique :</h4>
                    {invoice.payments.map((p) => (
                      <div key={p.id} className="text-sm flex justify-between py-1 text-gray-600">
                        <span>{formatDate(p.createdAt)} ({p.method})</span>
                        <span>{formatCurrency(Number(p.amount), p.currency)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {invoice.status !== 'PAID' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Enregistrer un paiement</CardTitle>
              </CardHeader>
              <CardContent>
                <form action={handleAddPayment} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Montant</Label>
                    <Input id="amount" name="amount" type="number" step="0.01" max={remaining} defaultValue={remaining} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="method">Méthode</Label>
                    <Select id="method" name="method" required>
                      <option value="VIREMENT">Virement bancaire</option>
                      <option value="CHEQUE">Chèque</option>
                      <option value="ESPECES">Espèces</option>
                      <option value="CARTE">Carte bancaire</option>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reference">Référence (N° chèque, etc.)</Label>
                    <Input id="reference" name="reference" />
                  </div>
                  <Button type="submit" className="w-full bg-green-600 hover:bg-green-700">
                    <CreditCard className="mr-2 h-4 w-4" /> Ajouter le paiement
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
