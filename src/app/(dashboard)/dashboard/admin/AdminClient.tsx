'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Settings, Database, Activity, UserCog, Key } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
};

export default function AdminClient({ logs }: { logs: any[] }) {
  const [activeTab, setActiveTab] = useState('audit');

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/30 flex items-center justify-center shadow-lg">
            <Shield className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 dark:from-white to-gray-600 dark:to-gray-400">Administration</h1>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants} className="flex gap-2 p-1 bg-white dark:bg-white/5 rounded-xl w-fit">
        {[
          { id: 'audit', icon: Activity, label: "Journaux d'audit" },
          { id: 'users', icon: UserCog, label: "Utilisateurs" },
          { id: 'system', icon: Settings, label: "Paramètres" },
          { id: 'backup', icon: Database, label: "Sauvegardes" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id 
                ? 'bg-white/10 text-white shadow-lg' 
                : 'text-gray-400 hover:text-white hover:bg-white dark:bg-white/5'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </motion.div>

      {activeTab === 'audit' && (
        <motion.div variants={itemVariants} className="glass-strong rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-white/5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Traçabilité des actions</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-white dark:bg-white/5 text-gray-400">
                <tr>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Utilisateur</th>
                  <th className="px-6 py-4 font-medium">Action</th>
                  <th className="px-6 py-4 font-medium">Entité</th>
                  <th className="px-6 py-4 font-medium">Détails</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-white/5">
                {logs.map((log) => (
                  <motion.tr 
                    variants={itemVariants}
                    key={log.id} 
                    className="hover:bg-gray-50 dark:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{new Date(log.createdAt).toLocaleString('fr-FR')}</td>
                    <td className="px-6 py-4">
                      <div className="text-gray-900 dark:text-white font-medium">{log.user.name}</div>
                      <div className="text-xs text-gray-500">{log.user.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded bg-white dark:bg-white/5 text-indigo-400 border border-gray-200 dark:border-white/10 text-xs font-mono">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      {log.entity} <span className="text-gray-500">#{log.entityId}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400 max-w-xs truncate" title={log.details || ''}>
                      {log.details || '-'}
                    </td>
                  </motion.tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      <Activity className="w-12 h-12 mx-auto mb-4 opacity-20" />
                      Aucun journal d'audit trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {activeTab !== 'audit' && (
        <motion.div variants={itemVariants} className="text-center py-24 glass-strong rounded-2xl border border-dashed border-gray-200 dark:border-white/10">
          <Key className="w-12 h-12 mx-auto mb-4 text-gray-600" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Module en cours de développement</h3>
          <p className="text-gray-500 dark:text-gray-400">Cette section de l'administration sera disponible prochainement.</p>
        </motion.div>
      )}
    </motion.div>
  );
}
