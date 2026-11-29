import { useEffect, useState } from "react";
import { config } from "../config";
import { formatPrice } from "../lib/format";
import { supabase } from "../lib/supabase";
import type { Product } from "../types";

function stockLabel(stock: number): string {
  if (stock === 0) return "Out of stock";
  if (stock <= 5) return `Only ${stock} left`;
  return `${stock} in stock`;
}

export function Storefront() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void supabase
      .from("products")
      .select("id, name, description, price_cents, image_url, stock")
      .order("name")
      .then(({ data, error: queryError }) => {
        if (queryError) setError(queryError.message);
        else setProducts(data as Product[]);
      });
  }, []);

  return (
    <>
      <h1>{config.productHeading}</h1>
      {error && <p className="error">{error}</p>}
      {!products && !error && <p className="muted">Loading...</p>}
      <div className="grid">
        {products?.map((product) => (
          <article key={product.id} className="card">
            <img src={product.image_url} alt={product.name} width={200} height={200} />
            <h2>{product.name}</h2>
            <p className="muted">{product.description}</p>
            <p className="row">
              <strong>{formatPrice(product.price_cents)}</strong>
              <span className={product.stock === 0 ? "badge out" : "badge"}>{stockLabel(product.stock)}</span>
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
