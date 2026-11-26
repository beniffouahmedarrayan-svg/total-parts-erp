'use client';

import { motion } from 'framer-motion';
import { Plus, Search, FileText, Download, CheckCircle, XCircle } from 'lucide-react';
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
    DRAFT: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    SENT: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    ACCEPTED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    REJECTED: 'bg-red-500/10 text-red-400 border-red-500/20',
    EXPIRED: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  };
  
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status] || styles.DRAFT}`}>
      {status}
    </span>
  );
};

export default function QuotationsClient({ quotations, initialQuery }: { quotations: any[], initialQuery: string }) {
  const router = useRouter();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get('q') as string;
    router.push(`/dashboard/quotations?q=${encodeURIComponent(q)}`);
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 dark:from-white to-gray-600 dark:to-gray-400">Devis</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Gérez vos propositions commerciales</p>
        </div>
        <Link 
          href="/dashboard/quotations/new"
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 transition-all hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nouveau Devis
        </Link>
      </motion.div>

      <motion.div variants={itemVariants} className="glass-strong rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-white/[0.02]">
          <form onSubmit={handleSearch} className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              name="q"
              defaultValue={initialQuery}
              placeholder="Rechercher par référence ou client..."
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
              {quotations.map((quotation) => (
                <motion.tr 
                  variants={itemVariants}
                  key={quotation.id} 
                  className="hover:bg-gray-50 dark:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-6 py-4 font-medium text-indigo-400">
                    <Link href={`/dashboard/quotations/${quotation.id}`} className="hover:underline">{quotation.reference}</Link>
                  </td>
                  <td className="px-6 py-4 text-gray-900 dark:text-white">{quotation.customer.companyName}</td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{new Date(quotation.createdAt).toLocaleDateString('fr-FR')}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">{new Intl.NumberFormat('fr-FR').format(quotation.totalTTC)} {quotation.currency}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={quotation.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <a href={`/api/pdf/quotation/${quotation.id}`} target="_blank" className="p-1.5 text-gray-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-md transition-colors" title="Télécharger PDF">
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {quotations.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    Aucun devis trouvé.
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
