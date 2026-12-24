import type { Product, ProductReviewData } from "@/types/product"

function splitSentences(value: string): string[] {
  return value
    .split(/[.!?]+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
}

export function createProductReviewData(product: Product): ProductReviewData {
  const effectScores = product.productfilter
    .filter((filter) => filter.slug === "skin-care" || filter.slug === "makeup")
    .flatMap((filter) =>
      filter.filterValues.map((value) => ({
        label: value.value,
        score: value.score,
      })),
    )

  const skinTypes = product.productfilter
    .find((filter) => filter.slug === "loai-da")
    ?.filterValues.map((value) => ({
      label: value.value,
      score: value.score,
    }))

  return {
    effectiveness: {
      summary: product.benefits,
      scores: effectScores,
      strengths: splitSentences(product.benefits),
      limitations: splitSentences(product.limitations),
    },
    ingredients: {
      summary: product.ingredients_summary,
      highlights: product.ingredients,
      safety: {
        summary: product.ingredients_summary,
      },
    },
    suitability: {
      skinTypes,
      avoidOrConsider: splitSentences(product.limitations),
    },
    reliability: {
      brandFoundedYear: product.founded_year || undefined,
      marketCount: product.market_count || undefined,
      standand: product.standand || undefined,
      brand: product.brand || undefined,
      origin: product.country || undefined,
      distributorType: product.seller_type || undefined,
      distributor: product.seller_name || undefined,
      strengths: {
        sold: product.sold || undefined,
        rating: product.rating || undefined,
        trust: product.trust || undefined,
      },
    },
  }
}
