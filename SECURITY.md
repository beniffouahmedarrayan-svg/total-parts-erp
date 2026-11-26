# Sécurité - TOTAL-CORE

Le projet implémente plusieurs couches de sécurité critiques selon les standards de l'industrie (OWASP).
Le cœur des utilitaires de sécurité se trouve dans `src/lib/security.ts`.

## 1. Authentification & Sessions (JWT)
- Gestion des sessions "Stateless" via JSON Web Tokens (JWT).
- Sécurisé via la librairie `jose`.
- Les tokens sont stockés dans des cookies `HttpOnly`, `Secure` et `SameSite=Strict` (via middleware Next.js).
- **Protection** : Empêche l'accès au token via JavaScript (protection contre XSS pour la session).

## 2. Protection CSRF (Cross-Site Request Forgery)
- Implémentation manuelle d'un système de token CSRF (Double Submit Cookie ou token stocké dans la DB/session).
- Chaque formulaire (Server Action) de mutation critique (`createSupplier`, `createOrder`, etc.) peut être enveloppé par une vérification CSRF :
  ```typescript
  import { validateCsrfToken } from '@/lib/security';
  // Dans la Server Action
  if (!await validateCsrfToken(formData.get('csrf_token'))) {
      throw new Error("Token CSRF invalide");
  }
  ```

## 3. Protection XSS (Cross-Site Scripting)
- React / Next.js protège nativement contre les failles XSS basiques lors du rendu.
- Pour les champs de texte enrichi (ex: "Notes / Conditions"), l'application utilise `isomorphic-dompurify`.
- **Méthode** : `sanitizeInput(input: string)` (dans `lib/security.ts`).

## 4. Rate Limiting (Limitation de débit)
- Protection contre les attaques par force brute (Brute Force) et Déni de Service (DDoS) au niveau applicatif.
- Un utilitaire `RateLimiter` en mémoire empêche une même adresse IP de soumettre trop de requêtes sur des endpoints sensibles (comme le Login ou l'API Gemini).
  ```typescript
  import { loginRateLimiter } from '@/lib/security';
  // Middleware ou Action
  await loginRateLimiter.consume(ipAddress);
  ```

## 5. Contrôle d'Accès Basé sur les Rôles (RBAC)
- Modèle de données Prisma incluant un Enum `Role` (SUPER_ADMIN, ADMIN, COMMERCIAL, STOCK, CLIENT_B2B).
- Le `middleware.ts` vérifie à chaque requête que l'utilisateur a le bon rôle pour accéder à un chemin donné (ex: `/dashboard/admin` réservé aux `SUPER_ADMIN`).
- Les actions backend (ex: `getBackups()`) vérifient le header `x-user-role`.

## 6. Audit & Traçabilité
- Toutes les actions sensibles (Création/Modification/Suppression) doivent être loguées via `createAuditLog(userId, action, entity, ...)` (`src/features/audit/actions.ts`).
- Permet de garder une trace légale et opérationnelle de qui a modifié une facture ou un devis.
