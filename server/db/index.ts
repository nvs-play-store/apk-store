import mysql from 'mysql2/promise'
import { drizzle, type MySql2Database } from 'drizzle-orm/mysql2'

let _db: MySql2Database | null = null

export async function getDb(): Promise<MySql2Database> {
  if (_db) return _db
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is required')
  const pool = mysql.createPool(url)
  _db = drizzle(pool, { mode: 'default' })
  return _db
}
