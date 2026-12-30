import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const { default: pool } = await import("./db");

  try {
    const result = await pool.query(
      `SELECT id, phone, role, is_active
       FROM users
       ORDER BY id`
    );

    console.table(result.rows);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("USER_LIST_ERROR:", error.message);
  process.exitCode = 1;
});
