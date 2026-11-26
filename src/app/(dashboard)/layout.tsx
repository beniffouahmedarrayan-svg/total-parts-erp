import Sidebar from '@/components/layout/Sidebar';
import FloatingAiAssistant from '@/components/layout/FloatingAiAssistant';
import { Bell } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-[#0a0a0f] text-gray-900 dark:text-gray-100 overflow-hidden transition-colors duration-300">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header (optional, if you want a top bar on mobile) */}
        <header className="lg:hidden h-16 border-b border-gray-200 dark:border-gray-200 dark:border-white/5 flex items-center justify-between px-4 transition-colors duration-300">
          <div className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500 dark:from-indigo-400 dark:to-purple-400">
            TOTAL-CORE
          </div>
          <button className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-white dark:bg-white/5 rounded-full">
            <Bell size={18} />
          </button>
        </header>

        {/* Top bar for desktop (optional) */}
        <div className="hidden lg:flex h-16 border-b border-gray-200 dark:border-gray-200 dark:border-white/5 items-center justify-end px-8 shrink-0 bg-white/80 dark:bg-[#0a0a0f]/80 backdrop-blur-md z-10 sticky top-0 transition-colors duration-300">
          <button className="relative p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-white dark:bg-white/5 rounded-full transition-colors hover:bg-gray-200 dark:hover:bg-white/10">
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full border-2 border-white dark:border-[#0a0a0f]"></span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-white/10 scrollbar-track-transparent">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>
      <FloatingAiAssistant />
    </div>
  );
}
