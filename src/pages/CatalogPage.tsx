import { useEffect } from 'react';
import { ProductList } from '../components/ProductList';
import { useProductsStore } from '../store/productsStore';
import ui from '../styles/ui.module.css';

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
        <div role="alert">
          <p>Could not load products. Please try again.</p>
          <button
            type="button"
            className={ui.button}
            onClick={() => {
              void fetchProducts();
            }}
          >
            Retry
          </button>
        </div>
      )}
      {status === 'success' && products.length === 0 && <p>No products available.</p>}
      {status === 'success' && products.length > 0 && <ProductList products={products} />}
    </section>
  );
}
