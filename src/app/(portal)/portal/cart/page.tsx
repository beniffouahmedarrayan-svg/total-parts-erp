'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, ShoppingCart, ArrowRight } from 'lucide-react';
import { createPortalOrder } from '@/features/portal/actions';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setCartItems(JSON.parse(localStorage.getItem('portalCart') || '[]'));
  }, []);

  const saveCart = (items: any[]) => {
    setCartItems(items);
    localStorage.setItem('portalCart', JSON.stringify(items));
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    
    setIsSubmitting(true);
    try {
      const items = cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }));
      
      const res = await createPortalOrder(items);
      
      if (res.success) {
        saveCart([]);
        alert("Commande passée avec succès !");
        router.push('/portal/my-orders');
      } else {
        alert(res.error || "Erreur lors de la commande.");
      }
    } catch (error) {
      console.error(error);
      alert("Une erreur inattendue est survenue.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-12">
          <ShoppingCart className="mx-auto h-16 w-16 text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white mb-2">Votre panier est vide</h2>
          <p className="text-gray-500 mb-8">Parcourez notre catalogue pour ajouter des articles à votre panier.</p>
          <Button onClick={() => router.push('/portal/catalog')}>
            Découvrir le catalogue <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-900 dark:text-white">Mon Panier</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Articles ({cartItems.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cartItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-4 py-4 border-b last:border-0">
                    <div className="w-16 h-16 bg-gray-100 rounded-md flex-shrink-0"></div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{item.name}</h4>
                      <p className="text-sm text-gray-500">Réf: {item.sku}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg">{Number(item.price).toFixed(2)} MAD</div>
                      <div className="text-sm text-gray-500">Qté: {item.quantity}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => saveCart(cartItems.filter((_, itemIndex) => itemIndex !== index))}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="w-full lg:w-80">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Récapitulatif</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Sous-total HT</span>
                <span className="font-medium">{calculateTotal().toFixed(2)} MAD</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">TVA (20%)</span>
                <span className="font-medium">{(calculateTotal() * 0.2).toFixed(2)} MAD</span>
              </div>
              <div className="border-t pt-4 mt-4 flex justify-between">
                <span className="font-bold">Total TTC</span>
                <span className="font-bold text-blue-600">{(calculateTotal() * 1.2).toFixed(2)} MAD</span>
              </div>
              
              <Button 
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700" 
                size="lg"
                onClick={handleCheckout}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Traitement...' : 'Valider la commande'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
