import { getQuotationById, convertToOrder, updateQuotationStatus } from '@/features/quotations/actions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart, Check, X, Send } from 'lucide-react';
import { notFound, redirect } from 'next/navigation';
import { STATUS_LABELS, STATUS_COLORS, formatCurrency, formatDate } from '@/lib/pdf';
import { QuotationStatus } from '@/lib/enums';;

export const dynamic = 'force-dynamic';

export default async function QuotationDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params;
  const quotation = await getQuotationById(id);

  if (!quotation) {
    notFound();
  }

  async function handleConvert() {
    'use server';
    const res = await convertToOrder(quotation!.id);
    if (res.success && res.id) {
      redirect(`/dashboard/orders/${res.id}`);
    } else {
      // If error, redirect back with a param
      redirect(`/dashboard/quotations/${quotation!.id}?error=convert`);
    }
  }

  async function handleMarkSent() {
    'use server';
    await updateQuotationStatus(quotation!.id, QuotationStatus.SENT);
    redirect(`/dashboard/quotations/${quotation!.id}`);
  }

  async function handleMarkRejected() {
    'use server';
    await updateQuotationStatus(quotation!.id, QuotationStatus.REJECTED);
    redirect(`/dashboard/quotations/${quotation!.id}`);
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            Devis {quotation.reference}
            <Badge className={STATUS_COLORS[quotation.status]}>{STATUS_LABELS[quotation.status]}</Badge>
          </h1>
          <p className="text-gray-500">Créé le {formatDate(quotation.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          {quotation.status !== QuotationStatus.ACCEPTED && quotation.status !== QuotationStatus.REJECTED && (
            <form action={handleConvert}>
              <Button className="bg-green-600 hover:bg-green-700 text-white">
                <ShoppingCart className="mr-2 h-4 w-4" /> Convertir en Commande
              </Button>
            </form>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Client</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-lg">{quotation.customer.companyName}</div>
            {quotation.customer.contactName && <div>Contact: {quotation.customer.contactName}</div>}
            <div className="text-gray-500 mt-2">
              {quotation.customer.address}<br />
              {quotation.customer.city}, {quotation.customer.country}<br />
              {quotation.customer.email}<br />
              {quotation.customer.phone}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Détails</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">Date d&apos;expiration:</span>
              <span className="font-medium">{formatDate(quotation.validUntil)}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">Devise:</span>
              <span className="font-medium">{quotation.currency}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">Créé par:</span>
              <span className="font-medium">{quotation.user.name}</span>
            </div>
            <div className="flex justify-between pb-2">
              <span className="text-gray-500">Statut:</span>
              <Badge className={STATUS_COLORS[quotation.status]}>{STATUS_LABELS[quotation.status]}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Articles</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                <th className="px-6 py-3">Produit</th>
                <th className="px-6 py-3 text-center">Quantité</th>
                <th className="px-6 py-3 text-right">Prix Unitaire HT</th>
                <th className="px-6 py-3 text-center">Remise</th>
                <th className="px-6 py-3 text-right">Total HT</th>
              </tr>
            </thead>
            <tbody>
              {quotation.items.map((item) => (
                <tr key={item.id} className="border-b dark:border-gray-800">
                  <td className="px-6 py-4">
                    <div className="font-medium">{item.product.name}</div>
                    <div className="text-xs text-gray-500">SKU: {item.product.sku}</div>
                  </td>
                  <td className="px-6 py-4 text-center">{item.quantity}</td>
                  <td className="px-6 py-4 text-right">{formatCurrency(Number(item.unitPrice), quotation.currency)}</td>
                  <td className="px-6 py-4 text-center">{Number(item.discount) > 0 ? `${item.discount}%` : '-'}</td>
                  <td className="px-6 py-4 text-right font-medium">{formatCurrency(Number(item.totalPrice), quotation.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CardContent className="pt-6 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex flex-col items-end space-y-2">
            <div className="flex justify-between w-64 text-gray-600">
              <span>Total HT:</span>
              <span>{formatCurrency(Number(quotation.totalHT), quotation.currency)}</span>
            </div>
            <div className="flex justify-between w-64 text-gray-600">
              <span>TVA ({Number(quotation.tvaRate)}%):</span>
              <span>{formatCurrency(Number(quotation.tvaAmount), quotation.currency)}</span>
            </div>
            <div className="flex justify-between w-64 text-lg font-bold border-t border-gray-200 dark:border-gray-700 pt-2 text-blue-600 dark:text-blue-400">
              <span>Total TTC:</span>
              <span>{formatCurrency(Number(quotation.totalTTC), quotation.currency)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {(quotation.status === QuotationStatus.DRAFT || quotation.status === QuotationStatus.SENT) && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-semibold">Changer le statut :</span>
              {quotation.status === QuotationStatus.DRAFT && (
                <form action={handleMarkSent}>
                  <Button type="submit" variant="outline" className="text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                    <Send className="h-4 w-4 mr-2" /> Marquer comme envoyé
                  </Button>
                </form>
              )}
              <form action={handleMarkRejected}>
                <Button type="submit" variant="outline" className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <X className="h-4 w-4 mr-2" /> Marquer comme rejeté
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
