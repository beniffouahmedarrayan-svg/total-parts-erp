'use client';

import { motion } from 'framer-motion';
import { Search, ShoppingCart, Eye, FileText } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    PENDING: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    PROCESSING: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    SHIPPED: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    DELIVERED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    CANCELLED: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status] || styles.PENDING}`}>
      {status}
    </span>
  );
};

export default function OrdersClient({ orders, initialQuery }: { orders: any[], initialQuery: string }) {
  const router = useRouter();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get('q') as string;
    router.push(`/dashboard/orders?q=${encodeURIComponent(q)}`);
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 dark:from-white to-gray-600 dark:to-gray-400">Commandes</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Suivi des commandes clients</p>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="glass-strong rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-white/[0.02]">
          <form onSubmit={handleSearch} className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              name="q"
              defaultValue={initialQuery}
              placeholder="Rechercher par référence..."
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            />
          </form>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-white dark:bg-white/5 text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">Référence</th>
                <th className="px-6 py-4 font-medium">Client</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Total TTC</th>
                <th className="px-6 py-4 font-medium">Statut</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-white/5">
              {orders.map((order) => (
                <motion.tr 
                  variants={itemVariants}
                  key={order.id} 
                  className="hover:bg-gray-50 dark:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-6 py-4 font-medium text-indigo-400">
                    <Link href={`/dashboard/orders/${order.id}`} className="hover:underline">{order.reference}</Link>
                  </td>
                  <td className="px-6 py-4 text-gray-900 dark:text-white">{order.customer.companyName}</td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">{new Intl.NumberFormat('fr-FR').format(order.totalTTC)} MAD</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link href={`/dashboard/orders/${order.id}`} className="p-1.5 text-gray-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-md transition-colors" title="Voir">
                        <Eye className="w-4 h-4" />
                      </Link>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    Aucune commande trouvée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}
