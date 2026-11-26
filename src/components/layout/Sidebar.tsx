'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Package, 
  Boxes, 
  Truck, 
  Users, 
  FileText, 
  ShoppingCart, 
  Receipt, 
  Shield, 
  LogOut, 
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { logoutUser } from '@/features/auth/actions';
import EliteThemeSwitcher from '@/components/ui/EliteThemeSwitcher';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Tableau de bord' },
  { href: '/dashboard/products', icon: Package, label: 'Catalogue' },
  { href: '/dashboard/stock', icon: Boxes, label: 'Stocks' },
  { href: '/dashboard/suppliers', icon: Truck, label: 'Fournisseurs' },
  { href: '/dashboard/customers', icon: Users, label: 'Clients' },
  { href: '/dashboard/quotations', icon: FileText, label: 'Devis' },
  { href: '/dashboard/orders', icon: ShoppingCart, label: 'Commandes' },
  { href: '/dashboard/invoices', icon: Receipt, label: 'Factures' },
  { href: '/dashboard/admin', icon: Shield, label: 'Administration' },
];

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logoutUser();
    router.push('/login');
  };

  return (
    <motion.aside 
      initial={false}
      animate={{ width: isCollapsed ? 80 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="bg-white dark:bg-[#0d0d14] border-r border-gray-200 dark:border-gray-200 dark:border-white/5 h-screen flex flex-col relative z-20 shrink-0 transition-colors duration-300"
    >
      {/* Top Header */}
      <div className="h-20 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-200 dark:border-white/5 transition-colors duration-300">
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2 overflow-hidden"
            >
              <div className="flex items-center gap-2">
                <Image
                  src="/logo-total.png"
                  alt="Logo TOTAL"
                  width={100}
                  height={40}
                  className="object-contain h-10 w-auto"
                  priority
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isCollapsed && (
          <div className="w-full flex justify-center">
            <Image
              src="/logo-total.png"
              alt="Logo TOTAL"
              width={40}
              height={40}
              className="object-contain h-9 w-9 rounded-md"
            />
          </div>
        )}

        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`absolute -right-3 top-6 bg-white dark:bg-[#1a1a24] border border-gray-200 dark:border-gray-200 dark:border-white/10 rounded-full p-1 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-indigo-500/20 shadow-sm transition-all z-30`}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1 overflow-x-hidden scrollbar-hide">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          
          return (
            <Link key={item.href} href={item.href} className="block relative group">
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' 
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white dark:bg-white/5'
              }`}>
                {isActive && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-indigo-500 rounded-r-full"
                  />
                )}
                
                <div className={`flex items-center justify-center ${isCollapsed ? 'w-full' : ''}`}>
                  <item.icon className={`w-5 h-5 transition-transform duration-200 ${
                    !isCollapsed ? 'group-hover:translate-x-0.5' : 'group-hover:scale-110'
                  }`} />
                </div>

                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="font-medium whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-2.5 py-1.5 bg-gray-900 text-gray-900 dark:text-white text-xs font-medium rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-xl">
                  {item.label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-200 dark:border-white/5 space-y-4 transition-colors duration-300">
        
        {/* Elite Theme Switcher */}
        {!isCollapsed && <EliteThemeSwitcher />}
        {isCollapsed && (
          <div className="flex justify-center mb-4">
             <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white dark:bg-white/5 flex items-center justify-center">
               <span className="text-[10px] text-gray-500">Thème</span>
             </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-200 group ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className={`w-5 h-5 transition-transform duration-200 ${
            !isCollapsed ? 'group-hover:-translate-x-0.5' : 'group-hover:scale-110'
          }`} />
          
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-medium whitespace-nowrap"
              >
                Déconnexion
              </motion.span>
            )}
          </AnimatePresence>
          
          {isCollapsed && (
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-2.5 py-1.5 bg-red-900 text-red-100 text-xs font-medium rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
              Déconnexion
            </div>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
