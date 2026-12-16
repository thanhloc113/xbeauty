function toQueryParts(strings, values) {
  let text = ""
  const parameters = []

  strings.forEach((part, index) => {
    text += part
    if (index < values.length) {
      parameters.push(values[index])
      text += `$${parameters.length}`
    }
  })

  return { text, parameters }
}

export async function runInTransaction(client, operation) {
  await client.connect()

  const transactionSql = async (strings, ...values) => {
    const { text, parameters } = toQueryParts(strings, values)
    const result = await client.query(text, parameters)
    return Array.isArray(result) ? result : (result?.rows ?? [])
  }

  try {
    await client.query("BEGIN")
    const result = await operation(transactionSql)
    await client.query("COMMIT")
    return result
  } catch (error) {
    await client.query("ROLLBACK")
    throw error
  } finally {
    await client.end()
  }
}
