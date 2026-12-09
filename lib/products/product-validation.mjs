const PRODUCT_UPDATE_STRING_FIELDS = [
  "image",
  "affiliate_link",
  "tiktok_shop_link",
  "short_description",
  "benefits",
  "usage",
  "product_link",
  "cta",
  "hook",
  "net_weight",
  "seller_type",
  "seller_name",
  "ingredients_summary",
  "brand",
  "market_count",
  "country",
  "standand",
  "trust",
]

const PRODUCT_UPDATE_NUMBER_FIELDS = [
  "rating",
  "review_count",
  "sold",
  "original_price",
  "best_price",
  "founded_year",
]

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isNullableString(value) {
  return typeof value === "string" || value === null
}

function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key)
}

function invalid(message) {
  return { valid: false, error: message }
}

export function validateProductUpdatePayload(productId, payload) {
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return invalid("Invalid product ID.")
  }

  if (!isRecord(payload)) {
    return invalid("Request body must be an object.")
  }

  if (!Number.isSafeInteger(payload.id) || payload.id !== productId) {
    return invalid("Product ID does not match the request.")
  }

  if (typeof payload.name !== "string" || payload.name.trim().length === 0) {
    return invalid("Product name is required.")
  }

  for (const field of PRODUCT_UPDATE_STRING_FIELDS) {
    if (!hasOwn(payload, field) || !isNullableString(payload[field])) {
      return invalid(`Invalid or missing product field: ${field}.`)
    }
  }

  if (
    !hasOwn(payload, "promotion_program") ||
    !isNullableString(payload.promotion_program)
  ) {
    return invalid("Invalid or missing product field: promotion_program.")
  }

  for (const field of PRODUCT_UPDATE_NUMBER_FIELDS) {
    const nullable = field === "founded_year" && payload[field] === null
    if (
      !hasOwn(payload, field) ||
      (!nullable &&
        (typeof payload[field] !== "number" ||
          !Number.isFinite(payload[field])))
    ) {
      return invalid(`Invalid or missing product field: ${field}.`)
    }
  }

  for (const field of ["flash_sale_start", "flash_sale_end"]) {
    const value = payload[field]
    if (
      !hasOwn(payload, field) ||
      !(
        value === null ||
        value === "" ||
        (typeof value === "string" && !Number.isNaN(Date.parse(value)))
      )
    ) {
      return invalid(`Invalid or missing product field: ${field}.`)
    }
  }

  if (
    !Array.isArray(payload.ingredients) ||
    !payload.ingredients.every(
      (ingredient) =>
      isRecord(ingredient) &&
      Number.isSafeInteger(ingredient.id) &&
      ingredient.id > 0 &&
      (ingredient.concentration === undefined ||
        isNullableString(ingredient.concentration)) &&
      (ingredient.notes === undefined || isNullableString(ingredient.notes))
    )
  ) {
    return invalid("Invalid product ingredients.")
  }

  if (
    !Array.isArray(payload.tags) ||
    !payload.tags.every((tag) => isRecord(tag) && Number.isSafeInteger(tag.id) && tag.id > 0)
  ) {
    return invalid("Invalid product tags.")
  }

  if (
    !Array.isArray(payload.productfilter) ||
    !payload.productfilter.every(
      (group) =>
        isRecord(group) &&
        Array.isArray(group.filterValues) &&
        group.filterValues.every(
          (value) =>
            isRecord(value) &&
            Number.isSafeInteger(value.id) &&
            value.id > 0 &&
            typeof value.score === "number" &&
            Number.isFinite(value.score)
        )
    )
  ) {
    return invalid("Invalid product filters.")
  }

  if (
    !Array.isArray(payload.reviews) ||
    !payload.reviews.every(
      (review) =>
        isRecord(review) &&
        Number.isSafeInteger(review.id) &&
        review.id >= 0 &&
        (review.media_type === "image" || review.media_type === "video") &&
        typeof review.media_url === "string" &&
        Number.isSafeInteger(review.display_order) &&
        review.display_order >= 0
    )
  ) {
    return invalid("Invalid product reviews.")
  }

  return {
    valid: true,
    product: {
      ...payload,
      flash_sale_start: payload.flash_sale_start || null,
      flash_sale_end: payload.flash_sale_end || null,
    },
  }
}

export function validateReviewReplacementPayload(payload) {
  if (
    !isRecord(payload) ||
    !Number.isSafeInteger(payload.product_id) ||
    payload.product_id <= 0 ||
    typeof payload.caption !== "string" ||
    !Array.isArray(payload.reviews) ||
    !payload.reviews.every(
      (review) =>
        isRecord(review) &&
        (review.media_type === "image" || review.media_type === "video") &&
        typeof review.media_url === "string" &&
        review.media_url.trim().length > 0
    )
  ) {
    return invalid("Invalid product review payload.")
  }

  return { valid: true, product: payload }
}
