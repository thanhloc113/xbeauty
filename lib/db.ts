import { Client, neon } from "@neondatabase/serverless"
import { runInTransaction } from "@/lib/db-transaction.mjs"

export const sql = neon(process.env.DATABASE_URL_PRODUCTION!)

export type TransactionSql = typeof sql

export async function withDatabaseTransaction<T>(
  operation: (transactionSql: TransactionSql) => Promise<T>
): Promise<T> {
  const client = new Client(process.env.DATABASE_URL_PRODUCTION!)
  return runInTransaction(client, operation)
}

