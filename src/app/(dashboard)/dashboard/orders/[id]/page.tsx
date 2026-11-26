import { getOrderById, updateOrderStatus } from '@/features/orders/actions';
import { createInvoice } from '@/features/invoices/actions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Truck, FileText, CheckCircle, Receipt } from 'lucide-react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { formatCurrency, formatDate } from '@/lib/pdf';
import { OrderStatus } from '@/lib/enums';;

export const dynamic = 'force-dynamic';

export default async function OrderDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  async function handleCreateInvoice() {
    'use server';
    try {
      const res = await createInvoice(order!.id);
      if (res.success && res.id) {
        redirect(`/dashboard/invoices/${res.id}`);
      } else {
        redirect(`/dashboard/orders/${order!.id}?error=invoice`);
      }
    } catch (e: any) {
      // redirect throws internally – re-throw it
      throw e;
    }
  }

  async function handleStatusChange(status: OrderStatus) {
    'use server';
    await updateOrderStatus(order!.id, status);
    redirect(`/dashboard/orders/${order!.id}`);
  }

  const hasInvoice = order.invoices && order.invoices.length > 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            Commande {order.reference}
            <Badge>{order.status}</Badge>
          </h1>
          <p className="text-gray-500">Créée le {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {!hasInvoice && (
            <form action={handleCreateInvoice}>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">
                <FileText className="mr-2 h-4 w-4" /> Générer Facture
              </Button>
            </form>
          )}
          {hasInvoice && (
            <Link href={`/dashboard/invoices/${order.invoices[0].id}`}>
              <Button variant="outline" className="text-green-600 border-green-300 hover:bg-green-50">
                <Receipt className="mr-2 h-4 w-4 text-green-500" />
                Voir la Facture
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Client</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-semibold text-lg">{order.customer.companyName}</div>
            <div className="text-gray-500 mt-2">
              {order.customer.address}<br />
              {order.customer.city}, {order.customer.country}<br />
              {order.customer.email}<br />
              {order.customer.phone}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mise à jour du statut</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <form action={handleStatusChange.bind(null, OrderStatus.PROCESSING)}>
                <Button type="submit" variant={order.status === OrderStatus.PROCESSING ? 'default' : 'outline'} size="sm">
                  <Package className="mr-2 h-4 w-4" /> En préparation
                </Button>
              </form>
              <form action={handleStatusChange.bind(null, OrderStatus.SHIPPED)}>
                <Button type="submit" variant={order.status === OrderStatus.SHIPPED ? 'default' : 'outline'} size="sm">
                  <Truck className="mr-2 h-4 w-4" /> Expédiée
                </Button>
              </form>
              <form action={handleStatusChange.bind(null, OrderStatus.DELIVERED)}>
                <Button type="submit" variant={order.status === OrderStatus.DELIVERED ? 'default' : 'outline'} size="sm" className={order.status === OrderStatus.DELIVERED ? 'bg-green-600 text-white' : ''}>
                  <CheckCircle className="mr-2 h-4 w-4" /> Livrée
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Articles Commandés</CardTitle>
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
              {order.items.map((item) => (
                <tr key={item.id} className="border-b dark:border-gray-800">
                  <td className="px-6 py-4">
                    <div className="font-medium">{item.product.name}</div>
                    <div className="text-xs text-gray-500">SKU: {item.product.sku}</div>
                  </td>
                  <td className="px-6 py-4 text-center">{item.quantity}</td>
                  <td className="px-6 py-4 text-right">{formatCurrency(Number(item.unitPrice), order.currency)}</td>
                  <td className="px-6 py-4 text-right font-medium">{formatCurrency(Number(item.totalPrice), order.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CardContent className="pt-6 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex flex-col items-end space-y-2">
            <div className="flex justify-between w-64 text-gray-600">
              <span>Total HT:</span>
              <span>{formatCurrency(Number(order.totalHT), order.currency)}</span>
            </div>
            <div className="flex justify-between w-64 text-gray-600">
              <span>TVA ({Number(order.tvaRate)}%):</span>
              <span>{formatCurrency(Number(order.tvaAmount), order.currency)}</span>
            </div>
            <div className="flex justify-between w-64 text-lg font-bold border-t border-gray-200 dark:border-gray-700 pt-2 text-blue-600 dark:text-blue-400">
              <span>Total TTC:</span>
              <span>{formatCurrency(Number(order.totalTTC), order.currency)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
