export async function createProductWithRelations(sql, body) {
  const slug = String(body.name ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

  const result = await sql`
    INSERT INTO products
    (name, slug, image, affiliate_link, product_link, short_description, benefits, usage,
     best_price, original_price, rating, review_count, sold, flash_sale_start, flash_sale_end, category_id, hook, cta)
    VALUES
    (${body.name}, ${slug}, ${body.image}, ${body.affiliate_link}, ${body.product_link}, ${body.short_description},
     ${body.benefits}, ${body.usage}, ${body.best_price}, ${body.original_price},
     ${body.rating}, ${body.review_count}, ${body.sold}, ${body.flash_sale_start || null},
     ${body.flash_sale_end || null}, ${body.category_id || null}, ${body.hook}, ${body.cta})
    RETURNING id
  `

  const productId = result[0]?.id
  if (!productId) throw new Error("PRODUCT_CREATE_FAILED")

  if (body.tags?.length) {
    for (const tag of body.tags) {
      await sql`
        INSERT INTO product_tag_map (product_id, tag_id)
        VALUES (${productId}, ${tag.id})
      `
    }
  }

  if (body.productfilter?.length) {
    for (const group of body.productfilter) {
      for (const value of group.filterValues) {
        await sql`
          INSERT INTO product_filter_map (product_id, product_filter_value_id)
          VALUES (${productId}, ${value.id})
        `
      }
    }
  }

  if (body.reviews?.length) {
    for (const review of body.reviews) {
      await sql`
        INSERT INTO product_reviews (product_id, media_type, media_url, display_order)
        VALUES (${productId}, ${review.media_type}, ${review.media_url}, ${review.display_order})
      `
    }
  }

  return productId
}

async function updateProduct(sql, id, body) {
  const {
    name,
    image,
    affiliate_link,
    tiktok_shop_link,
    short_description,
    benefits,
    usage,
    rating,
    review_count,
    sold,
    original_price,
    best_price,
    flash_sale_start,
    flash_sale_end,
    product_link,
    cta,
    hook,
    promotion_program,
    net_weight,
    seller_type,
    seller_name,
    ingredients_summary,
    brand,
    market_count,
    founded_year,
    country,
    standand,
    trust,
  } = body

  const slug = String(name ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  const result = await sql`
    UPDATE products
    SET
      name = ${name},
      slug = ${slug},
      image = ${image},
      affiliate_link = ${affiliate_link},
      tiktok_shop_link = ${tiktok_shop_link},
      short_description = ${short_description},
      benefits = ${benefits},
      usage = ${usage},
      rating = ${rating},
      review_count = ${review_count},
      sold = ${sold},
      original_price = ${original_price},
      best_price = ${best_price},
      flash_sale_start = ${flash_sale_start ?? null},
      flash_sale_end = ${flash_sale_end ?? null},
      product_link = ${product_link},
      cta = ${cta},
      hook = ${hook},
      promotion_program = ${promotion_program},
      net_weight = ${net_weight},
      seller_type = ${seller_type},
      seller_name = ${seller_name},
      ingredients_summary = ${ingredients_summary},
      brand = ${brand},
      market_count = ${market_count},
      founded_year = ${founded_year},
      country = ${country},
      standand = ${standand},
      trust = ${trust}
    WHERE id = ${id}
    RETURNING id
  `

  return result[0]?.id ?? null
}

async function updateProductIngredients(sql, productId, ingredients) {
  const existing = await sql`
    SELECT ingredient_id, position, concentration, notes
    FROM product_ingredients_map
    WHERE product_id = ${productId}
  `
  const existingIds = existing.map((item) => Number(item.ingredient_id))
  const incomingIngredients = ingredients.map((ingredient, index) => ({
    ingredient_id: Number(ingredient.id),
    position: index + 1,
    concentration: ingredient.concentration ?? null,
    notes: ingredient.notes ?? null,
  }))
  const incomingIds = incomingIngredients.map((item) => item.ingredient_id)
  const idsToDelete = existingIds.filter((id) => !incomingIds.includes(id))

  for (const ingredientId of idsToDelete) {
    await sql`
      DELETE FROM product_ingredients_map
      WHERE product_id = ${productId} AND ingredient_id = ${ingredientId}
    `
  }

  await sql`
    UPDATE product_ingredients_map
    SET position = -position
    WHERE product_id = ${productId}
  `

  for (const ingredient of incomingIngredients) {
    if (!existingIds.includes(ingredient.ingredient_id)) continue
    await sql`
      UPDATE product_ingredients_map
      SET position = ${ingredient.position},
          concentration = ${ingredient.concentration},
          notes = ${ingredient.notes}
      WHERE product_id = ${productId}
        AND ingredient_id = ${ingredient.ingredient_id}
    `
  }

  for (const ingredient of incomingIngredients) {
    if (existingIds.includes(ingredient.ingredient_id)) continue
    await sql`
      INSERT INTO product_ingredients_map (
        product_id, ingredient_id, position, concentration, notes
      )
      VALUES (
        ${productId}, ${ingredient.ingredient_id}, ${ingredient.position},
        ${ingredient.concentration}, ${ingredient.notes}
      )
    `
  }
}

async function updateProductTags(sql, productId, tags) {
  const existing = await sql`
    SELECT tag_id FROM product_tag_map WHERE product_id = ${productId}
  `
  const existingIds = existing.map((item) => Number(item.tag_id))
  const incomingIds = tags.map((tag) => Number(tag.id))
  const idsToDelete = existingIds.filter((id) => !incomingIds.includes(id))
  const idsToInsert = incomingIds.filter((id) => !existingIds.includes(id))

  for (const id of idsToDelete) {
    await sql`DELETE FROM product_tag_map WHERE product_id = ${productId} AND tag_id = ${id}`
  }
  for (const id of idsToInsert) {
    await sql`INSERT INTO product_tag_map (product_id, tag_id) VALUES (${productId}, ${id})`
  }
}

async function updateProductFilters(sql, productId, productfilter) {
  const existing = await sql`
    SELECT product_filter_value_id, score
    FROM product_filter_map
    WHERE product_id = ${productId}
  `
  const incomingValues = productfilter.flatMap((group) =>
    group.filterValues.map((value) => ({
      id: Number(value.id),
      score: Number(value.score),
    }))
  )
  const existingIds = existing.map((item) => Number(item.product_filter_value_id))
  const incomingIds = incomingValues.map((value) => value.id)
  const idsToDelete = existingIds.filter((id) => !incomingIds.includes(id))
  const valuesToInsert = incomingValues.filter((value) => !existingIds.includes(value.id))
  const valuesToUpdate = incomingValues.filter((value) => {
    const existingValue = existing.find(
      (item) => Number(item.product_filter_value_id) === value.id
    )
    return existingValue && Number(existingValue.score) !== value.score
  })

  for (const id of idsToDelete) {
    await sql`
      DELETE FROM product_filter_map
      WHERE product_id = ${productId}
        AND product_filter_value_id = ${id}
    `
  }
  for (const value of valuesToInsert) {
    await sql`
      INSERT INTO product_filter_map (product_id, product_filter_value_id, score)
      VALUES (${productId}, ${value.id}, ${value.score})
    `
  }
  for (const value of valuesToUpdate) {
    await sql`
      UPDATE product_filter_map
      SET score = ${value.score}
      WHERE product_id = ${productId}
        AND product_filter_value_id = ${value.id}
    `
  }
}

async function updateProductReviews(sql, productId, reviews) {
  const existing = await sql`
    SELECT id, media_type, media_url, display_order
    FROM product_reviews
    WHERE product_id = ${productId}
  `
  const existingMap = new Map(existing.map((review) => [Number(review.id), review]))
  const existingIds = existing.map((review) => Number(review.id))
  const incomingIds = reviews
    .filter((review) => review.id && Number(review.id) > 0)
    .map((review) => Number(review.id))
  const idsToDelete = existingIds.filter((id) => !incomingIds.includes(id))

  for (const id of idsToDelete) {
    await sql`DELETE FROM product_reviews WHERE id = ${id}`
  }

  for (const review of reviews) {
    const id = Number(review.id)
    if (!id || !existingMap.has(id)) continue
    const old = existingMap.get(id)
    if (
      old.media_type !== review.media_type ||
      old.media_url !== review.media_url ||
      Number(old.display_order) !== review.display_order
    ) {
      await sql`
        UPDATE product_reviews
        SET media_type = ${review.media_type},
            media_url = ${review.media_url},
            display_order = ${review.display_order}
        WHERE id = ${id}
      `
    }
  }

  const newReviews = reviews.filter((review) => {
    const id = Number(review.id)
    return !id || !existingMap.has(id)
  })
  for (const review of newReviews) {
    await sql`
      INSERT INTO product_reviews (product_id, media_type, media_url, display_order)
      VALUES (${productId}, ${review.media_type}, ${review.media_url}, ${review.display_order})
    `
  }
}

export async function updateProductWithRelations(sql, id, body) {
  const productId = await updateProduct(sql, id, body)
  if (productId === null) return null

  await updateProductIngredients(sql, productId, body.ingredients)
  await updateProductTags(sql, productId, body.tags)
  await updateProductFilters(sql, productId, body.productfilter)
  await updateProductReviews(sql, productId, body.reviews)

  return productId
}

export async function replaceProductReviews(sql, productId, caption, reviews) {
  const products = await sql`
    SELECT id FROM products WHERE id = ${productId} FOR UPDATE
  `
  if (products.length === 0) return false

  await sql`
    INSERT INTO product_review_meta (product_id, caption)
    VALUES (${productId}, ${caption})
    ON CONFLICT (product_id)
    DO UPDATE SET caption = EXCLUDED.caption
  `

  await sql`DELETE FROM product_reviews WHERE product_id = ${productId}`

  for (let index = 0; index < reviews.length; index += 1) {
    const review = reviews[index]
    await sql`
      INSERT INTO product_reviews (product_id, media_type, media_url, display_order)
      VALUES (${productId}, ${review.media_type}, ${review.media_url}, ${index})
    `
  }

  return true
}
