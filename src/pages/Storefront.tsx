import { useEffect, useState } from "react";
import { config } from "../config";
import { formatPrice } from "../lib/format";
import { supabase } from "../lib/supabase";
import type { Product } from "../types";

const LOW_STOCK = 5;

function stockState(stock: number): { label: string; tone: string } {
  if (stock === 0) return { label: "Sold out", tone: "out" };
  if (stock <= LOW_STOCK) return { label: `Only ${stock} left`, tone: "low" };
  return { label: `${stock} in stock`, tone: "" };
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
      <section className="hero">
        <h1 className="display">{config.heroTitle}</h1>
        <p>{config.heroText}</p>
        <a className="btn" href="#collection">Shop the collection</a>
      </section>

      <figure className="hero-photo">
        <img src={config.heroImage} alt={config.heroImageAlt} width={1600} height={900} fetchPriority="high" />
      </figure>

      <section id="collection" className="collection-head">
        <h2 className="display">{config.productHeading}</h2>
        <p>{config.productNote}</p>
      </section>

      {error && <p className="error page">{error}</p>}
      {!products && !error && <p className="muted page">Loading...</p>}
      <div className="grid">
        {products?.map((product) => {
          const stock = stockState(product.stock);
          return (
            <article key={product.id} className={stock.tone === "out" ? "product sold-out" : "product"}>
              <div className="product-photo">
                <img src={product.image_url} alt={product.name} width={900} height={900} loading="lazy" />
              </div>
              <div className="row">
                <h2>{product.name}</h2>
                <span className="num">{formatPrice(product.price_cents)}</span>
              </div>
              <p className="desc">{product.description}</p>
              <p className={`stock ${stock.tone}`}>{stock.label}</p>
            </article>
          );
        })}
      </div>

      <section className="promises" aria-label="Shipping and returns">
        <div>
          <h3>30-day returns</h3>
          <p>Unused and in its box, from the day it arrives. The support chat can open the return for you.</p>
        </div>
        <div>
          <h3>Ships in two days</h3>
          <p>Packed in our studio within 2 business days. Orders over $75 ship free.</p>
        </div>
        <div>
          <h3>Chipped on arrival?</h3>
          <p>Send a photo within 7 days and we replace or refund it. Keep the broken piece.</p>
        </div>
      </section>
    </>
  );
}
