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
}
