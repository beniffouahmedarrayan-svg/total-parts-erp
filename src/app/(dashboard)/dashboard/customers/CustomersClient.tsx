'use client';

import { motion } from 'framer-motion';
import { Plus, Search, Edit, Trash2, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deleteCustomer } from '@/features/customers/actions';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function CustomersClient({ customers, initialQuery }: { customers: any[], initialQuery: string }) {
  const router = useRouter();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get('q') as string;
    router.push(`/dashboard/customers?q=${encodeURIComponent(q)}`);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Supprimer le client "${name}" ?`)) return;
    const res = await deleteCustomer(id);
    if (res.success) {
      router.refresh();
    } else {
      alert(res.error || 'Suppression impossible.');
    }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 dark:from-white to-gray-600 dark:to-gray-400">Clients B2B</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Gestion de votre portefeuille clients professionnels</p>
        </div>
        <Link 
          href="/dashboard/customers/new"
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 transition-all hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nouveau Client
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
              placeholder="Rechercher une entreprise ou un ICE..."
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            />
          </form>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-white dark:bg-white/5 text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">Entreprise</th>
                <th className="px-6 py-4 font-medium">Contact</th>
                <th className="px-6 py-4 font-medium">Email / Tél</th>
                <th className="px-6 py-4 font-medium">Ville</th>
                <th className="px-6 py-4 font-medium">ICE</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-white/5">
              {customers.map((customer) => (
                <motion.tr 
                  variants={itemVariants}
                  key={customer.id} 
                  className="hover:bg-gray-50 dark:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{customer.companyName}</td>
                  <td className="px-6 py-4 text-gray-300">{customer.contactName || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="text-indigo-400">{customer.email || '-'}</div>
                    <div className="text-xs text-gray-500">{customer.phone || '-'}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-300">{customer.city || '-'}</td>
                  <td className="px-6 py-4 font-mono text-xs text-gray-500">{customer.ice || '-'}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link href={`/dashboard/customers/${customer.id}/edit`} className="p-1.5 text-gray-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-md transition-colors" title="Modifier">
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDelete(customer.id, customer.companyName)} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-colors" title="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    Aucun client trouvé.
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
