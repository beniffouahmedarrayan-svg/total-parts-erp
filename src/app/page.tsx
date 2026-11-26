import Link from "next/link";
import { ArrowRight, Package, Server, ShieldCheck, Globe, Zap, BarChart3 } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col font-sans overflow-hidden">
      {/* Ambient glow effects */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/8 rounded-full blur-[130px] pointer-events-none" />

      {/* Header */}
      <header className="px-6 lg:px-12 h-20 flex items-center justify-between border-b border-gray-200 dark:border-white/5 bg-[#0a0a0f]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl shrink-0">
            T
          </div>
          <span className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            TOTAL<span className="text-indigo-400">PARTS</span>
          </span>
        </div>
        <nav className="flex gap-4 sm:gap-6 items-center">
          <Link 
            href="/login" 
            className="px-6 py-2.5 text-sm font-medium rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 transition-all hover:shadow-lg hover:shadow-indigo-500/25 hover:scale-[1.02]"
          >
            Se connecter
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="w-full py-24 md:py-36 lg:py-48 px-6 lg:px-12 relative">
          <div className="max-w-5xl mx-auto text-center space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-sm text-gray-500 dark:text-gray-400">
              <Zap className="w-4 h-4 text-indigo-400" />
              Plateforme de Gestion Intégrée
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-[1.1]">
              L'écosystème unifié pour{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                TOTALPARTS
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
              ERP complet et portail B2B intégrés. Gérez vos stocks, ventes, factures et clients depuis une seule plateforme ultra-performante.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
              <Link
                href="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full text-base font-medium bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 transition-all hover:shadow-xl hover:shadow-indigo-500/25 hover:scale-[1.02]"
              >
                Accéder à la plateforme
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                href="/portal/catalog"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-full text-base font-medium bg-white dark:bg-white/5 text-white border border-gray-200 dark:border-white/10 hover:bg-white/10 hover:border-white/20 transition-all"
              >
                Découvrir le catalogue
              </Link>
            </div>
          </div>
        </section>

        {/* Stats Banner */}
        <section className="py-16 px-6 lg:px-12 border-y border-gray-200 dark:border-white/5">
          <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "2,500+", label: "Pièces référencées" },
              { value: "150+", label: "Clients B2B actifs" },
              { value: "98%", label: "Taux de satisfaction" },
              { value: "24/7", label: "Accès plateforme" },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                  {stat.value}
                </div>
                <div className="mt-2 text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 px-6 lg:px-12">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Une solution{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                  complète
                </span>
              </h2>
              <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
                Tout ce dont vous avez besoin pour gérer votre activité d'import-export de pièces automobiles.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Server,
                  title: "ERP Puissant",
                  description: "Gestion centralisée de vos stocks, devis, factures et fournisseurs avec des outils analytiques avancés.",
                  gradient: "from-blue-500/20 to-indigo-500/20",
                  iconColor: "text-blue-400",
                },
                {
                  icon: Package,
                  title: "Portail B2B",
                  description: "Expérience d'achat simplifiée pour vos clients professionnels avec prix personnalisés et suivi en temps réel.",
                  gradient: "from-purple-500/20 to-pink-500/20",
                  iconColor: "text-purple-400",
                },
                {
                  icon: ShieldCheck,
                  title: "Sécurité Maximale",
                  description: "Protection des données, authentification forte, et journaux d'audit pour garantir la traçabilité.",
                  gradient: "from-emerald-500/20 to-teal-500/20",
                  iconColor: "text-emerald-400",
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="group relative p-8 rounded-2xl bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-300 hover:-translate-y-1"
                >
                  <div className={`h-14 w-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6`}>
                    <feature.icon className={`h-7 w-7 ${feature.iconColor}`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{feature.title}</h3>
                  <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-sm text-gray-600 border-t border-gray-200 dark:border-white/5">
        <p>© {new Date().getFullYear()} TOTALPARTS SARL. Tous droits réservés. — Zone Industrielle, Casablanca, Maroc</p>
      </footer>
    </div>
  );
}
