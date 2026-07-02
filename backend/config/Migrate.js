/**
 * Run this once to create the database + tables:
 *   node config/migrate.js
 */
require('dotenv').config()
const fs = require('fs')
const path = require('path')
const mysql = require('mysql2/promise')

async function migrate() {
  console.log('🔧 Connecting to MySQL...')

  // Connect WITHOUT a database first (so CREATE DATABASE works)
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  })

  try {
    const schemaPath = path.join(__dirname, 'schema.sql')
    const schema = fs.readFileSync(schemaPath, 'utf8')

    console.log('📦 Running schema.sql...')
    await connection.query(schema)

    console.log('✅ Database and tables created successfully!')
    console.log('   - applications')
    console.log('   - payments')
    console.log('   - webhook_logs')
  } catch (err) {
    console.error('❌ Migration failed:', err.message)
    process.exit(1)
  } finally {
    await connection.end()
  }
}

migrate()