'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Package, Users, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Link from 'next/link';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

const COLORS = ['#818cf8', '#a78bfa', '#c084fc', '#e879f9', '#f472b6'];

export default function DashboardClient({ stats }: { stats: any }) {
  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-900 dark:from-white dark:to-gray-600 dark:to-gray-400">Tableau de bord</h1>
          <p className="text-gray-500 dark:text-gray-500 dark:text-gray-400 mt-1">Vue d'ensemble de votre activité</p>
        </div>
      </motion.div>
      
      <motion.div variants={containerVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Chiffre d'Affaires" 
          value={`${new Intl.NumberFormat('fr-FR').format(stats.metrics.revenue)} MAD`}
          icon={<TrendingUp className="h-6 w-6 text-emerald-400" />}
          gradient="from-emerald-500/20 to-teal-500/20"
        />
        <StatCard 
          title="Commandes" 
          value={stats.metrics.orders}
          icon={<Package className="h-6 w-6 text-blue-400" />}
          gradient="from-blue-500/20 to-indigo-500/20"
        />
        <StatCard 
          title="Clients Actifs" 
          value={stats.metrics.customers}
          icon={<Users className="h-6 w-6 text-purple-400" />}
          gradient="from-purple-500/20 to-pink-500/20"
        />
        <StatCard 
          title="Alertes Stock" 
          value={stats.metrics.lowStock}
          icon={<AlertTriangle className="h-6 w-6 text-amber-400" />}
          gradient="from-amber-500/20 to-orange-500/20"
          valueColor="text-amber-400"
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={itemVariants} className="glass-strong rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-900 dark:text-white mb-6">Revenus Mensuels</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.charts.monthlyRevenue}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="revenue" fill="url(#colorRevenue)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="glass-strong rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-900 dark:text-white mb-6">Répartition par Catégorie</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.charts.categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {stats.charts.categoryData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <motion.div variants={itemVariants} className="glass-strong rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-200 dark:border-white/5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Commandes Récentes</h2>
          <Link href="/dashboard/orders" className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center group transition-colors">
            Voir tout <ArrowUpRight className="ml-1 h-4 w-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
            <thead className="text-xs uppercase bg-gray-100 dark:bg-white dark:bg-white/5 text-gray-500 dark:text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">Réf.</th>
                <th className="px-6 py-4 font-medium">Client</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Montant TTC</th>
                <th className="px-6 py-4 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-200 dark:divide-white/5">
              {stats.recentOrders.map((order: any, index: number) => (
                <motion.tr 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  key={order.id} 
                  className="hover:bg-gray-50 dark:hover:bg-gray-50 dark:bg-white/[0.02] transition-colors"
                >
                  <td className="px-6 py-4 font-medium text-indigo-600 dark:text-indigo-400">
                    <Link href={`/dashboard/orders/${order.id}`} className="hover:underline">{order.reference}</Link>
                  </td>
                  <td className="px-6 py-4 font-medium">{order.customer.companyName}</td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-500 dark:text-gray-400">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900 dark:text-gray-900 dark:text-white">{new Intl.NumberFormat('fr-FR').format(order.totalTTC)} MAD</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                      order.status === 'DELIVERED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                      order.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                      'bg-blue-500/10 text-blue-400 border-blue-500/20'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                </motion.tr>
              ))}
              {stats.recentOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">Aucune commande récente</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatCard({ title, value, icon, gradient, valueColor = "text-gray-900 dark:text-white" }: { title: string, value: string | number, icon: React.ReactNode, gradient: string, valueColor?: string }) {
  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ y: -4, scale: 1.01 }}
      className="glass-strong p-6 rounded-2xl relative overflow-hidden group"
    >
      <div className={`absolute -right-12 -top-12 w-32 h-32 rounded-full bg-gradient-to-br ${gradient} blur-2xl opacity-30 dark:opacity-50 group-hover:opacity-60 dark:group-hover:opacity-100 transition-opacity duration-500`} />
      <div className="relative z-10 flex justify-between items-start">
        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-500 dark:text-gray-400">{title}</p>
          <p className={`text-2xl lg:text-3xl font-bold ${valueColor}`}>{value}</p>
        </div>
        <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center border border-gray-200/50 dark:border-gray-200 dark:border-white/5`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
