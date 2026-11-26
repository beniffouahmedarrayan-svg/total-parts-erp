'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

async function buildLocalAssistantResponse(query: string) {
  const [products, customersCount, ordersCount, invoicesCount, recentOrders] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      select: { name: true, sku: true, quantity: true, minStock: true },
      orderBy: { updatedAt: 'desc' },
      take: 50,
    }),
    prisma.customer.count(),
    prisma.order.count(),
    prisma.invoice.count(),
    prisma.order.findMany({
      include: { customer: true },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
  ]);

  const lowStock = products.filter((product) => product.quantity <= product.minStock);
  const outOfStock = products.filter((product) => product.quantity <= 0);
  const queryLower = query.toLowerCase();

  if (queryLower.includes('stock') || queryLower.includes('rupture')) {
    const lowStockList = lowStock
      .slice(0, 5)
      .map((product) => `${product.name} (${product.sku})`)
      .join(', ');

    return [
      `Stock actif: ${products.length} produits.`,
      `Alertes stock: ${lowStock.length}, dont ${outOfStock.length} en rupture.`,
      lowStockList ? `Produits a surveiller: ${lowStockList}.` : 'Aucun produit critique dans les donnees chargees.',
    ].join(' ');
  }

  if (queryLower.includes('commande') || queryLower.includes('vente')) {
    const recent = recentOrders
      .map((order) => `${order.reference} - ${order.customer.companyName}`)
      .join(', ');

    return [
      `Commandes en base: ${ordersCount}.`,
      recent ? `Dernieres commandes: ${recent}.` : 'Aucune commande recente.',
    ].join(' ');
  }

  if (queryLower.includes('client')) {
    return `Clients B2B en base: ${customersCount}. Vous pouvez les gerer depuis le module Clients et creer devis, commandes et factures lies a chaque client.`;
  }

  if (queryLower.includes('facture') || queryLower.includes('paiement')) {
    return `Factures en base: ${invoicesCount}. Ouvrez le module Factures pour enregistrer les paiements et telecharger les PDF.`;
  }

  return `Resume ERP: ${products.length} produits actifs, ${customersCount} clients, ${ordersCount} commandes et ${invoicesCount} factures. Je peux aussi repondre sur les stocks, clients, commandes, factures ou produits.`;
}

export async function askAssistant(query: string) {
  try {
    const user = await requireAuth();
    const fallbackText = await buildLocalAssistantResponse(query);

    const systemPrompt = `Tu es l'assistant IA de l'ERP TOTAL-CORE pour TOTALPARTS SARL.
Ton role est d'aider les employes a trouver de l'information dans la base de donnees.
Reponds de maniere professionnelle et synthetique.
La question de l'utilisateur est: "${query}"`;

    let responseText = '';
    let tokensUsed = 0;
    const apiKey = process.env.GEMINI_API_KEY || '';
    const hasUsableApiKey = apiKey && !/votre|your|example|change|cle|clé/i.test(apiKey);

    if (!hasUsableApiKey) {
      responseText = `${fallbackText}\n\nNote: ajoutez une cle GEMINI_API_KEY valide dans .env pour activer les reponses generatives.`;
    } else {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [{ text: systemPrompt }],
                },
              ],
            }),
          }
        );

        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload?.error?.message || `Gemini request failed with ${response.status}`);
        }

        responseText = payload?.candidates?.[0]?.content?.parts
          ?.map((part: { text?: string }) => part.text || '')
          .join('')
          .trim();
        tokensUsed = payload?.usageMetadata?.totalTokenCount || 0;

        if (!responseText) {
          throw new Error('Gemini returned an empty response');
        }
      } catch (error) {
        console.error('Gemini API Error:', error);
        responseText = `${fallbackText}\n\nNote: Gemini est indisponible pour le moment, donc cette reponse utilise les donnees ERP locales.`;
      }
    }

    await prisma.aiQuery.create({
      data: {
        userId: user.id,
        query,
        response: responseText,
        tokensUsed,
      },
    });

    return { success: true, text: responseText };
  } catch (error) {
    console.error('Assistant error:', error);
    return { success: false, error: "Une erreur est survenue avec l'assistant IA." };
  }
}

export async function getAiHistory() {
  const user = await requireAuth();

  return prisma.aiQuery.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });
}
