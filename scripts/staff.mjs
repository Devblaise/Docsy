// Manages who can open the staff console (/admin). There is deliberately no
// web page or API for this: it needs the database credentials.
//
//   npm run staff -- list
//   npm run staff -- add ada@example.com
//   npm run staff -- remove ada@example.com
import "dotenv/config"

import pg from "pg"

const [command, rawEmail] = process.argv.slice(2)
const email = rawEmail?.trim().toLowerCase()

if (
  !["list", "add", "remove"].includes(command) ||
  (command !== "list" && !email)
) {
  console.error("Usage: npm run staff -- list | add <email> | remove <email>")
  process.exit(1)
}

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  console.error("DATABASE_URL is not set")
  process.exit(1)
}

const client = new pg.Client({ connectionString })
try {
  await client.connect()
  console.log(`Database: ${client.host}/${client.database}`)

  if (command === "list") {
    const { rows } = await client.query(
      `SELECT u.email, s."createdAt" FROM "staff" s
       JOIN "user" u ON u.id = s."userId" ORDER BY s."createdAt"`
    )
    if (rows.length === 0) console.log("No staff yet.")
    for (const row of rows) {
      console.log(`${row.email}  (since ${row.createdAt.toISOString()})`)
    }
  } else {
    const { rows } = await client.query(
      `SELECT id, "emailVerified" FROM "user" WHERE lower(email) = $1`,
      [email]
    )
    const user = rows[0]
    if (!user) throw new Error(`No account for ${email}. Sign in once first.`)

    if (command === "add") {
      if (!user.emailVerified) throw new Error(`${email} isn't verified.`)
      await client.query(
        `INSERT INTO "staff" ("userId") VALUES ($1) ON CONFLICT DO NOTHING`,
        [user.id]
      )
      console.log(`${email} is staff.`)
    } else {
      const { rowCount } = await client.query(
        `DELETE FROM "staff" WHERE "userId" = $1`,
        [user.id]
      )
      console.log(rowCount ? `${email} removed.` : `${email} wasn't staff.`)
    }
  }
} catch (error) {
  console.error(
    error.code === "42P01"
      ? "The staff table doesn't exist yet: run npm run db:deploy."
      : error.message
  )
  process.exitCode = 1
} finally {
  await client.end()
}
