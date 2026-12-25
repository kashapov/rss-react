import { useEffect } from 'react';
import { ErrorAlert } from '../components/ErrorAlert';
import { ProductList } from '../components/ProductList';
import { useProductsStore } from '../store/productsStore';

export function CatalogPage() {
  const status = useProductsStore((state) => state.status);
  const products = useProductsStore((state) => state.products);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  return (
    <section aria-labelledby="catalog-heading">
      <h2 id="catalog-heading">Catalog</h2>

      {(status === 'idle' || status === 'loading') && <output>Loading products...</output>}

      {status === 'error' && (
        <ErrorAlert
          message="Could not load products. Please try again."
          onRetry={() => {
            void fetchProducts();
          }}
        />
      )}

      {status === 'success' && products.length === 0 && <p>No products available.</p>}

      {status === 'success' && products.length > 0 && <ProductList products={products} />}
    </section>
  );
}
