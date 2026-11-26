'use client';

import { useActionState, useEffect } from 'react';
import { loginUser } from '@/features/auth/actions';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const initialState = {
  error: '',
  success: false,
  redirectPath: '',
};

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginUser, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state?.success && state.redirectPath) {
      router.push(state.redirectPath);
    }
  }, [state, router]);

  return (
    <div className="flex min-h-screen bg-[#0a0a0f]">
      {/* LEFT SIDE - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-[#0a0a0f]">
        <div className="absolute inset-0 bg-[url('https://www.totalparts.fr/modules/jeremyresponsivethememaker/img/15/logo-dark.png')] opacity-5 bg-repeat mix-blend-overlay"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-[#0a0a0f]/80"></div>
        
        <div className="relative z-10 mb-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-indigo-500/30">
            T
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            TOTAL<span className="text-indigo-400">PARTS</span>
          </span>
        </div>

        <div className="relative z-10 max-w-xl">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl font-extrabold text-white mb-6 leading-tight"
          >
            Bienvenue sur <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">TOTAL-CORE</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg text-indigo-200/80 mb-12"
          >
            La plateforme de gestion intégrée ultra-performante pour TOTALPARTS SARL.
          </motion.p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { value: '+2,500', label: 'Pièces' },
              { value: '150+', label: 'Clients' },
              { value: '98%', label: 'Satisfaction' },
              { value: '24/7', label: 'Support' }
            ].map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 + (i * 0.1) }}
                className="glass p-4 rounded-xl"
              >
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-sm text-indigo-300">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        {/* Glow effect behind form */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none"></div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md relative z-10"
        >
          <div className="glass-strong rounded-3xl p-10 shadow-2xl">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Connexion</h2>
              <p className="text-gray-500 dark:text-gray-400">Accédez à votre espace sécurisé</p>
            </div>
            
            <form action={formAction} className="space-y-6">
              <div className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">Adresse Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                    placeholder="nom@entreprise.com"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-300">Mot de passe</label>
                    <a href="#" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">Oublié ?</a>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {state?.error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl flex items-start"
                >
                  {state.error}
                </motion.div>
              )}

              <button 
                type="submit" 
                disabled={isPending}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/25 transition-all transform hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100 flex justify-center items-center"
              >
                {isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Se connecter'
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-white/5 text-center">
              <p className="text-xs text-gray-500">
                Protégé par le système de sécurité TOTAL-CORE.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
