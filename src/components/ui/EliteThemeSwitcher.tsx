'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

export default function EliteThemeSwitcher() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  // Éviter le mismatch d'hydratation
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="h-12 w-full rounded-2xl bg-white dark:bg-white/5 animate-pulse" />;
  }

  const isDark = theme === 'dark';

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative flex items-center w-full h-12 p-1 bg-gray-100 dark:bg-[#1a1a24] rounded-2xl border border-gray-200 dark:border-gray-200 dark:border-white/10 shadow-inner overflow-hidden group transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
    >
      {/* Fond actif animé (le curseur) */}
      <motion.div
        layout
        className="absolute h-[85%] w-[48%] rounded-xl bg-white dark:bg-[#2d2d3d] shadow-sm dark:shadow-[0_0_15px_rgba(255,255,255,0.05)] border border-gray-200/50 dark:border-gray-200 dark:border-white/5"
        animate={{
          x: isDark ? '100%' : '2%',
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      />

      {/* Icône Soleil (Thème Clair) */}
      <div className={`relative z-10 w-1/2 flex items-center justify-center gap-2 transition-colors duration-300 ${isDark ? 'text-gray-500 hover:text-gray-500 dark:text-gray-400' : 'text-amber-500'}`}>
        <Sun className="w-4 h-4" />
        <span className="text-xs font-semibold tracking-wide">Clair</span>
      </div>

      {/* Icône Lune (Thème Sombre) */}
      <div className={`relative z-10 w-1/2 flex items-center justify-center gap-2 transition-colors duration-300 ${isDark ? 'text-indigo-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-500'}`}>
        <Moon className="w-4 h-4" />
        <span className="text-xs font-semibold tracking-wide">Sombre</span>
      </div>
    </button>
  );
}
