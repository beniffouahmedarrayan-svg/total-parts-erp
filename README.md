# TOTAL-CORE: ERP & Portail B2B

TOTAL-CORE est une solution complète (ERP + Portail B2B) conçue sur mesure pour TOTALPARTS SARL (import-export de pièces automobiles et industrielles).
Développé avec Next.js 15, TypeScript, Tailwind CSS, et Prisma (PostgreSQL).

## 🚀 Fonctionnalités Principales

### Module ERP (Back-Office)
- **Tableau de bord intelligent** : KPIs, graphiques (Recharts), alertes de stock.
- **Gestion des Produits & Fournisseurs** : Catalogue centralisé, gestion multi-devises (MAD, EUR, USD).
- **Ventes (Devis, Commandes, Factures)** : Génération PDF automatique (@react-pdf/renderer).
- **Gestion de Stock** : Historique des mouvements (Entrées/Sorties), alertes de seuil.
- **CRM (Clients B2B)** : Suivi client, liaison avec le portail B2B.
- **Assistant IA (Gemini)** : Intégration pour la prédiction de rupture de stock, l'analyse des ventes, etc.
- **Administration** : Journaux d'audit (Logs) et historique des sauvegardes.

### Portail B2B (E-commerce)
- **Catalogue Client** : Recherche avancée, prix spécifiques.
- **Panier & Commandes** : Processus de commande rapide.
- **Espace Client** : Historique des commandes, factures téléchargeables.

## 🛠️ Stack Technique
- **Framework** : Next.js 15 (App Router, Server Actions)
- **Langage** : TypeScript
- **Base de données** : PostgreSQL via Prisma ORM
- **UI & Styling** : Tailwind CSS, Shadcn UI, Lucide Icons
- **Génération PDF** : @react-pdf/renderer
- **Graphiques** : Recharts
- **Sécurité** : JWT (jose), protection CSRF, anti-XSS (isomorphic-dompurify), Rate Limiting.

## ⚙️ Installation & Lancement (Local)

1. **Cloner et installer les dépendances** :
   ```bash
   npm install
   ```

2. **Configuration Environnement** :
   Vérifiez que votre fichier `.env` contient la bonne URL vers votre base PostgreSQL locale.
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/totalcore"
   JWT_SECRET="votre_secret_tres_long_et_securise"
   GEMINI_API_KEY="votre_cle_api_google_gemini"
   ```

3. **Initialiser la base de données (Prisma)** :
   Générez les tables puis injectez les données de test :
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

4. **Lancer le serveur de développement** :
   ```bash
   npm run dev
   ```

5. **Accéder à l'application** :
   Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.
   - **Admin** : `admin@totalparts.ma` / `admin123`
   - **Client B2B** : `client@entreprise.com` / `client123`

## 🔒 Sécurité
Voir [SECURITY.md](SECURITY.md) pour les détails sur les implémentations de sécurité.
