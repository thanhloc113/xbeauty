
"use client";

import { useEffect, useState } from "react";

type SpecialProduct = {
  id: string;
  name: string;
  image: string;
  short_description: string;
  affiliate_link: string;
};

type SpecialProductListProps = {
  category: string;
  title?: string;
};

export default function SpecialProductList({
  category,
  title = "Gợi ý dành cho ngày đặc biệt",
}: SpecialProductListProps) {
  const [products, setProducts] = useState<SpecialProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const params = new URLSearchParams();

        if (category) {
          params.append("category", category);
        }

        params.append("limit", "20");
        params.append("page", "1");
        params.append("sort", "rating");
        params.append("includeTotal", "false");
        params.append("view", "card");

        const res = await fetch(`/api/list-products?${params}`);

        if (!res.ok) {
          throw new Error("Không thể tải sản phẩm");
        }

        const data = await res.json();
        setProducts(data.products || []);
      } catch (error) {
        console.error(error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    if (category) {
      load();
    }
  }, [category]);

  if (loading) {
    return (
      <div className="flex w-full justify-center py-5">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-pink-400" />
      </div>
    );
  }

  if (!products.length) return null;

  return (
    <section className="w-full space-y-3 py-3">

      {/* TITLE */}
<h2 className="
  bg-gradient-to-r
  from-red-400 via-amber-200 to-emerald-300
  bg-clip-text text-center
  text-sm font-bold tracking-wide
  text-transparent
  drop-shadow-[0_0_8px_rgba(255,200,100,0.35)]
  sm:text-base
">
  <span className="mr-2 text-red-400">✦</span>
  {title}
  <span className="ml-2 text-emerald-300">✦</span>
</h2>

      {/* PRODUCT GRID */}
      <div className="grid w-full grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
        {products.map((product) => (
          <a
            key={product.id}
            href={product.affiliate_link}
            target="_blank"
            rel="noopener noreferrer sponsored"
            aria-label={`Xem sản phẩm ${product.name}`}
            className="

              group relative flex min-w-0 flex-col
              overflow-hidden rounded-lg

              border border-red-500/70
              bg-gradient-to-br
              from-[#21134D] via-[#17133D] to-[#100D2B]

              shadow-[0_0_8px_rgba(255,0,60,0.45),0_0_15px_rgba(255,0,60,0.2)]

              transition-all duration-300 ease-out
              hover:scale-[1.04]
              hover:border-red-400
              hover:shadow-[0_0_12px_rgba(255,0,60,0.9),0_0_28px_rgba(255,0,60,0.55)]

              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-pink-400
            ">
            {/* GLOW LAYER */}
            <div className="
              pointer-events-none absolute inset-0 z-10
              bg-gradient-to-br
              from-red-500/10 via-transparent to-rose-500/15

              transition-all duration-300

              group-hover:from-red-500/25
              group-hover:via-red-500/5
              group-hover:to-rose-500/35
            " />

            {/* IMAGE */}
            <div className="relative aspect-square w-full overflow-hidden bg-[#100D2B]">
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                className="
                   h-full w-full object-cover
                  transition-transform duration-500
                  group-hover:scale-105
                "
              />

              <div className="
                absolute inset-0
                bg-gradient-to-t
                from-[#100D2B]/45 to-transparent
              " />

              {/* ACCENT */}
              <span className="
              absolute right-1.5 top-1.5
              text-xs text-red-300
              drop-shadow-[0_0_8px_rgba(255,0,60,0.6)]

              transition-all duration-300
              group-hover:text-red-200
              group-hover:drop-shadow-[0_0_12px_rgba(255,0,60,1)]
              ">
                ✦
              </span>
            </div>

            {/* INFORMATION */}
            <div className="relative z-20 flex flex-1 flex-col gap-1 p-1.5 text-left sm:p-2">

              <h3 className="
                line-clamp-2 w-full
                text-[9px] font-bold leading-snug
                text-white

                transition-all duration-300
                group-hover:text-red-100
                group-hover:drop-shadow-[0_0_7px_rgba(255,0,60,0.85)]

                sm:text-[10px]
              ">
                {product.name}
              </h3>

              <p className="
                line-clamp-2 w-full
                text-[8px] leading-relaxed
                text-indigo-100/85
                sm:text-[9px]
              ">
                {product.short_description}
              </p>

              <span className="
              mt-auto pt-1
              text-[8px] font-bold
              text-red-300
              drop-shadow-[0_0_7px_rgba(255,0,60,0.9)]
              sm:text-[9px] 
              ">
                Big Deal Mùa Giáng Sinh ↗
              </span>

            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
