import { getPortalOrders } from '@/features/portal/actions';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, Truck, CheckCircle } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/pdf';

export const dynamic = 'force-dynamic';

export default async function PortalOrdersPage() {
  const orders = await getPortalOrders();

  const STATUS_CONFIG: any = {
    PENDING: { label: 'En attente', color: 'warning', icon: Package },
    PROCESSING: { label: 'En préparation', color: 'default', icon: Package },
    SHIPPED: { label: 'Expédiée', color: 'info', icon: Truck },
    DELIVERED: { label: 'Livrée', color: 'success', icon: CheckCircle },
    CANCELLED: { label: 'Annulée', color: 'destructive', icon: Package }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Mes Commandes</h1>

      <div className="space-y-4">
        {orders.map((order) => {
          const config = STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING;
          const StatusIcon = config.icon;

          return (
            <Card key={order.id} className="overflow-hidden">
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 border-b border-gray-200 dark:border-gray-800 flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-6">
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Commande passée le</div>
                    <div className="font-medium">{formatDate(order.createdAt)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Total TTC</div>
                    <div className="font-medium text-blue-600">{formatCurrency(Number(order.totalTTC), order.currency)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">N° Commande</div>
                    <div className="font-mono font-medium">{order.reference}</div>
                  </div>
                </div>
                <Badge variant={config.color} className="flex items-center gap-1.5 px-3 py-1 text-sm">
                  <StatusIcon className="w-4 h-4" /> {config.label}
                </Badge>
              </div>
              <CardContent className="p-0">
                <ul className="divide-y divide-gray-200 dark:divide-gray-800">
                  {order.items.map((item, index) => (
                    <li key={index} className="p-4 flex items-center gap-4">
                      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-md flex-shrink-0"></div>
                      <div className="flex-1">
                        <h4 className="font-medium text-lg">{item.product.name}</h4>
                        <p className="text-sm text-gray-500">Réf: {item.product.sku}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{formatCurrency(Number(item.unitPrice), order.currency)}</div>
                        <div className="text-sm text-gray-500">Qté: {item.quantity}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}

        {orders.length === 0 && (
          <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800">
            <Package className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-900 dark:text-white">Aucune commande</h3>
            <p className="text-gray-500">Vous n'avez pas encore passé de commande.</p>
          </div>
        )}
      </div>
    </div>
  );
}
