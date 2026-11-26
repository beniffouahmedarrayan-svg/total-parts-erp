'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Boxes, ArrowDownRight, ArrowUpRight, ArrowRightLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { addStockMovement } from '@/features/stock/actions';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

const TypeBadge = ({ type }: { type: string }) => {
  if (type === 'IN') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <ArrowDownRight className="w-3.5 h-3.5" />
        Entrée
      </span>
    );
  }
  if (type === 'OUT') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
        <ArrowUpRight className="w-3.5 h-3.5" />
        Sortie
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
      <ArrowRightLeft className="w-3.5 h-3.5" />
      Ajustement
    </span>
  );
};

export default function StockClient({ movements, products }: { movements: any[], products: any[] }) {
  const router = useRouter();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const productId = formData.get('productId') as string;
    const type = formData.get('type') as any;
    const quantity = Number(formData.get('quantity'));
    const reason = formData.get('reason') as string;

    if (!productId || !type || !Number.isFinite(quantity) || quantity < 0) {
      alert('Veuillez renseigner un produit, un type et une quantité valide.');
      return;
    }

    setIsSubmitting(true);
    const res = await addStockMovement(productId, type, quantity, reason);
    setIsSubmitting(false);

    if (res.success) {
      setIsFormOpen(false);
      router.refresh();
    } else {
      alert(res.error || 'Mouvement impossible.');
    }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 dark:from-white to-gray-600 dark:to-gray-400">Mouvements de Stock</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Historique des entrées, sorties et ajustements</p>
        </div>
        <button
          onClick={() => setIsFormOpen((value) => !value)}
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 transition-all hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nouveau Mouvement
        </button>
      </motion.div>

      {isFormOpen && (
        <motion.form
          variants={itemVariants}
          onSubmit={handleSubmit}
          className="glass-strong rounded-2xl p-5 grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
        >
          <label className="space-y-2 md:col-span-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Produit</span>
            <select name="productId" required className="w-full rounded-lg bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-2 text-gray-900 dark:text-white">
              <option value="">Sélectionner un produit</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.sku}) - stock {product.quantity}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Type</span>
            <select name="type" required className="w-full rounded-lg bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-2 text-gray-900 dark:text-white">
              <option value="IN">Entrée</option>
              <option value="OUT">Sortie</option>
              <option value="ADJUSTMENT">Ajustement</option>
              <option value="INVENTORY">Inventaire</option>
            </select>
          </label>
          <label className="space-y-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Quantité</span>
            <input name="quantity" type="number" min="0" required className="w-full rounded-lg bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-2 text-gray-900 dark:text-white" />
          </label>
          <label className="space-y-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Raison</span>
            <input name="reason" className="w-full rounded-lg bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-2 text-gray-900 dark:text-white" />
          </label>
          <div className="md:col-span-5 flex justify-end gap-3">
            <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-white/10 text-gray-300">
              Annuler
            </button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-50">
              {isSubmitting ? 'Enregistrement...' : 'Enregistrer le mouvement'}
            </button>
          </div>
        </motion.form>
      )}

      <motion.div variants={itemVariants} className="glass-strong rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-white dark:bg-white/5 text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Produit / SKU</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Quantité</th>
                <th className="px-6 py-4 font-medium">Raison / Réf</th>
                <th className="px-6 py-4 font-medium">Créé par</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-white/5">
              {movements.map((movement) => (
                <motion.tr 
                  variants={itemVariants}
                  key={movement.id} 
                  className="hover:bg-gray-50 dark:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{new Date(movement.createdAt).toLocaleString('fr-FR')}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900 dark:text-white">{movement.product.name}</div>
                    <div className="font-mono text-xs text-gray-500">{movement.product.sku}</div>
                  </td>
                  <td className="px-6 py-4">
                    <TypeBadge type={movement.type} />
                  </td>
                  <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">{movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}</td>
                  <td className="px-6 py-4">
                    <div className="text-gray-300">{movement.reason || '-'}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{movement.user?.name || 'Système'}</td>
                </motion.tr>
              ))}
              {movements.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <Boxes className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    Aucun mouvement trouvé.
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
