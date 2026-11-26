import { getPortalInvoices } from '@/features/portal/actions';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Download } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/pdf';

export const dynamic = 'force-dynamic';

export default async function PortalInvoicesPage() {
  const invoices = await getPortalInvoices();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Mes Factures</h1>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800 dark:text-gray-400">
              <tr>
                <th className="px-6 py-4">N° Facture</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Échéance</th>
                <th className="px-6 py-4">N° Commande</th>
                <th className="px-6 py-4">Montant TTC</th>
                <th className="px-6 py-4">Statut</th>
                <th className="px-6 py-4 text-right">Télécharger</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {invoices.map((invoice) => {
                const totalPaid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
                const isPaid = invoice.status === 'PAID';
                
                return (
                  <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-6 py-4 font-mono font-medium">{invoice.reference}</td>
                    <td className="px-6 py-4">{formatDate(invoice.createdAt)}</td>
                    <td className="px-6 py-4">
                      <span className={!isPaid && new Date(invoice.dueDate) < new Date() ? 'text-red-600 font-medium' : ''}>
                        {formatDate(invoice.dueDate)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{invoice.order?.reference}</td>
                    <td className="px-6 py-4 font-semibold text-blue-600">
                      {formatCurrency(Number(invoice.totalTTC), invoice.currency)}
                    </td>
                    <td className="px-6 py-4">
                      {isPaid ? (
                        <Badge variant="success">Payée</Badge>
                      ) : (
                        <Badge variant="warning">En attente</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <a href={`/api/pdf/invoice/${invoice.id}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="text-blue-600 hover:text-blue-700">
                          <Download className="h-4 w-4" />
                        </Button>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {invoices.length === 0 && (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-300 mb-3" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-900 dark:text-white">Aucune facture</h3>
              <p className="text-gray-500">Vous n'avez pas encore de factures.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
