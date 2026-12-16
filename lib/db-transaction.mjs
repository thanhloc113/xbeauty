<<<<<<< HEAD
function createTransactionSql(client) {
  return async (strings, ...values) => {
    let query = strings[0]
    for (let index = 0; index < values.length; index += 1) {
      query += `$${index + 1}${strings[index + 1]}`
    }

    const result = await client.query(query, values)
    return result.rows
  }
}

export async function runInTransaction(client, operation) {
  let connected = false
  let transactionStarted = false
  let failed = false
  let failure
  let result

  try {
    await client.connect()
    connected = true
    transactionStarted = true
    await client.query("BEGIN")
    result = await operation(createTransactionSql(client))
    await client.query("COMMIT")
    transactionStarted = false
  } catch (error) {
    failed = true
    failure = error

    if (connected && transactionStarted) {
      try {
        await client.query("ROLLBACK")
      } catch (rollbackError) {
        failure = new AggregateError(
          [error, rollbackError],
          "Transaction failed and rollback also failed."
        )
      }
    }
  }

  if (connected) {
    try {
      await client.end()
    } catch (closeError) {
      if (failed) {
        throw new AggregateError(
          [failure, closeError],
          "Transaction failed and closing the database connection also failed."
        )
      }
      throw closeError
    }
  }

  if (failed) throw failure
  return result
=======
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
>>>>>>> c2949b7a1717c62a097a0dd2abc5d7462a0ba619
}
