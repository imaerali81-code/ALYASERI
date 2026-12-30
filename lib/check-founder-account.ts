import pool from "./db";

async function main() {
  const phone = process.argv[2];

  if (!phone) {
    throw new Error("Phone number is required");
  }

  try {
    const result = await pool.query(
      `SELECT id, role, is_active
       FROM users
       WHERE phone = $1`,
      [phone]
    );

    console.table(result.rows);
  } finally {
    await pool.end();
  }
}

main().catch(console.error);
