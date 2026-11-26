'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, ShoppingCart, Package } from 'lucide-react';
import { getPortalCatalog } from '@/features/portal/actions';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function CatalogPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Toutes');
  const [cartMessage, setCartMessage] = useState('');

  useEffect(() => {
    async function loadCatalog() {
      try {
        const data = await getPortalCatalog(search);
        setProducts(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadCatalog();
  }, [search]);

  const visibleProducts = selectedCategory === 'Toutes'
    ? products
    : products.filter((product) => product.category?.name === selectedCategory);

  const categories = ['Toutes', ...Array.from(new Set(products.map((product) => product.category?.name).filter(Boolean)))];

  const addToCart = (product: any) => {
    const current = JSON.parse(localStorage.getItem('portalCart') || '[]');
    const existing = current.find((item: any) => item.productId === product.id);
    const next = existing
      ? current.map((item: any) => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [
          ...current,
          {
            productId: product.id,
            name: product.name,
            sku: product.sku,
            price: Number(product.sellingPrice),
            quantity: 1,
          },
        ];
    localStorage.setItem('portalCart', JSON.stringify(next));
    setCartMessage(`${product.name} ajouté au panier`);
    window.setTimeout(() => setCartMessage(''), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center bg-indigo-900/20 border border-indigo-500/20 rounded-3xl p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px]" />
        
        <div className="relative z-10">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-2">Catalogue B2B</h1>
          <p className="text-indigo-200">Parcourez nos références de pièces automobiles</p>
        </div>

        <div className="relative z-10 w-full md:w-96">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
            <div className="relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher une pièce, référence OEM..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-[#0d0d14] border-none rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Categories Filter */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide"
      >
        {categories.map((cat, i) => (
          <button 
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-6 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-white text-black' 
                : 'bg-white dark:bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-gray-200 dark:border-white/5'
            }`}
          >
            {cat}
          </button>
        ))}
      </motion.div>

      {cartMessage && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {cartMessage}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="glass-strong rounded-2xl h-[380px] animate-pulse"></div>
          ))}
        </div>
      ) : visibleProducts.length > 0 ? (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {visibleProducts.map((product) => (
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              key={product.id}
              className="glass p-5 rounded-2xl group flex flex-col h-full"
            >
              <div className="aspect-square bg-white dark:bg-white/5 rounded-xl mb-4 flex items-center justify-center overflow-hidden relative">
                <Package className="w-16 h-16 text-white/10 group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute top-3 left-3">
                  {product.quantity > 0 ? (
                    <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/20 backdrop-blur-md">En stock</span>
                  ) : (
                    <span className="px-2.5 py-1 bg-red-500/20 text-red-400 text-xs font-semibold rounded-full border border-red-500/20 backdrop-blur-md">Rupture</span>
                  )}
                </div>
              </div>

              <div className="flex-1 flex flex-col">
                <div className="text-xs text-indigo-400 font-mono mb-1">{product.sku}</div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">{product.name}</h3>
                {product.oemReference && (
                  <p className="text-xs text-gray-500 mb-4">OEM: {product.oemReference}</p>
                )}
                
                <div className="mt-auto pt-4 border-t border-gray-200 dark:border-white/5 flex items-end justify-between">
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Prix B2B HT</p>
                    <p className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300">
                      {new Intl.NumberFormat('fr-FR').format(product.sellingPrice)} MAD
                    </p>
                  </div>
                  <button 
                    onClick={() => addToCart(product)}
                    disabled={product.quantity <= 0}
                    title="Ajouter au panier"
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-indigo-500 text-white flex items-center justify-center transition-all disabled:opacity-50 disabled:hover:bg-white/10"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <div className="text-center py-24 glass-strong rounded-2xl">
          <Package className="w-16 h-16 mx-auto mb-4 text-gray-600" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Aucun produit trouvé</h3>
          <p className="text-gray-500 dark:text-gray-400">Essayez de modifier vos critères de recherche.</p>
        </div>
      )}
    </div>
  );
}
