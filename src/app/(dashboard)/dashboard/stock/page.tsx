import { getStockMovements } from '@/features/stock/actions';
import StockClient from './StockClient';
import { getProducts } from '@/features/products/actions';

export default async function StockPage() {
  const [movements, products] = await Promise.all([
    getStockMovements(),
    getProducts(),
  ]);

  const serialized = movements.map((m) => ({
    id: m.id,
    type: m.type,
    quantity: m.quantity,
    reason: m.reason,
    createdAt: m.createdAt.toISOString(),
    productId: m.productId,
    product: { name: m.product.name, sku: m.product.sku },
    user: m.user ? { name: m.user.name } : null,
  }));

  const serializedProducts = products.map((product) => ({
    id: product.id,
    name: product.name,
    sku: product.sku,
    quantity: product.quantity,
  }));

  return <StockClient movements={serialized} products={serializedProducts} />;
}
