'use client';

import { motion } from 'framer-motion';
import { Plus, Search, Edit, Trash2, Package } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deleteProduct } from '@/features/products/actions';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function ProductsClient({ products, initialQuery }: { products: any[], initialQuery: string }) {
  const router = useRouter();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get('q') as string;
    router.push(`/dashboard/products?q=${encodeURIComponent(q)}`);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Supprimer le produit "${name}" ?`)) return;
    const res = await deleteProduct(id);
    if (res.success) {
      router.refresh();
    } else {
      alert(res.error || 'Suppression impossible.');
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-900 dark:from-white dark:to-gray-600 dark:to-gray-400">Catalogue Produits</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Gérez vos articles, prix et niveaux de stock</p>
        </div>
        <Link 
          href="/dashboard/products/new"
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 transition-all hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nouveau Produit
        </Link>
      </motion.div>

      <motion.div variants={itemVariants} className="glass-strong rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-gray-50 dark:bg-white/[0.02]">
          <form onSubmit={handleSearch} className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              name="q"
              defaultValue={initialQuery}
              placeholder="Rechercher un produit (Nom, SKU)..."
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-200 dark:border-white/10 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            />
          </form>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-gray-100 dark:bg-white dark:bg-white/5 text-gray-500 dark:text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">SKU</th>
                <th className="px-6 py-4 font-medium">Nom</th>
                <th className="px-6 py-4 font-medium">Catégorie</th>
                <th className="px-6 py-4 font-medium">Prix Vente</th>
                <th className="px-6 py-4 font-medium">Stock</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-200 dark:divide-white/5">
              {products.map((product) => (
                <motion.tr 
                  variants={itemVariants}
                  key={product.id} 
                  className="hover:bg-gray-50 dark:hover:bg-gray-50 dark:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-6 py-4 font-mono text-xs text-gray-500 dark:text-gray-500 dark:text-gray-400">{product.sku}</td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-900 dark:text-white">{product.name}</td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-500 dark:text-gray-400">{product.category?.name || '-'}</td>
                  <td className="px-6 py-4 font-semibold text-indigo-400">{new Intl.NumberFormat('fr-FR').format(product.sellingPrice)} MAD</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      product.quantity <= 0 ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                      product.quantity <= product.minStock ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                      'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {product.quantity} {product.quantity <= 0 ? '(Rupture)' : product.quantity <= product.minStock ? '(Bas)' : ''}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link href={`/dashboard/products/${product.id}/edit`} className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-400/10 rounded-md transition-colors" title="Modifier">
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDelete(product.id, product.name)} className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-400/10 rounded-md transition-colors" title="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <Package className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    Aucun produit trouvé.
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
