import { getProducts } from '@/features/products/actions';
import ProductsClient from './ProductsClient';

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q || '';
  const products = await getProducts(query);

  const serializedProducts = products.map((product) => ({
    id: product.id,
    sku: product.sku,
    name: product.name,
    purchasePrice: Number(product.purchasePrice),
    sellingPrice: Number(product.sellingPrice),
    quantity: product.quantity,
    minStock: product.minStock,
    category: product.category ? { name: product.category.name } : null,
    supplier: product.supplier ? { name: product.supplier.name } : null,
  }));

  return <ProductsClient products={serializedProducts} initialQuery={query} />;
}
