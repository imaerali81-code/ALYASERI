import pool from "./db";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

async function main() {
  const client = await pool.connect();
  const rl = createInterface({ input: stdin, output: stdout });
  let transactionOpen = false;

  try {
    await client.query("BEGIN");
    transactionOpen = true;

    // قفل عملية تهيئة Founder على مستوى قاعدة البيانات
    const lock = await client.query(
      `SELECT lock_name
       FROM system_bootstrap_lock
       WHERE lock_name = $1
       FOR UPDATE`,
      ["founder_bootstrap"]
    );

    if (lock.rows.length !== 1) {
      throw new Error("Bootstrap lock is missing. Aborting.");
    }

    // التحقق من الحساب المستهدف
    const account = await client.query(
      `SELECT id, role, is_active
       FROM users
       WHERE id = $1
       FOR UPDATE`,
      ["2"]
    );

    if (account.rows.length !== 1 || !account.rows[0].is_active) {
      throw new Error("Founder account not found or inactive.");
    }

    const user = account.rows[0];

    if (user.role === "founder") {
      await client.query("ROLLBACK");
      transactionOpen = false;
      console.log("This account is already the founder.");
      return;
    }

    if (user.role !== "customer") {
      throw new Error("Unexpected account role. Aborting.");
    }

    // التأكد من عدم وجود Founder آخر
    const existingFounder = await client.query(
      `SELECT id
       FROM users
       WHERE role = 'founder'
       LIMIT 1`
    );

    if (existingFounder.rows.length > 0) {
      throw new Error("Another founder already exists. Aborting.");
    }

    console.log("Account verification passed.");
    console.log("Target account ID:", user.id);
    console.log("Current role:", user.role);

    const confirmation = await rl.question(
      "Type PROMOTE-ACCOUNT-2 to confirm: "
    );

    if (confirmation !== "PROMOTE-ACCOUNT-2") {
      await client.query("ROLLBACK");
      transactionOpen = false;
      console.log("Cancelled. No changes were made.");
      return;
    }

    await client.query(
      `UPDATE users
       SET role = 'founder'
       WHERE id = $1`,
      ["2"]
    );

    await client.query(
      `INSERT INTO audit_logs
       (actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [
        "2",
        "founder.bootstrap",
        "user",
        "2",
        JSON.stringify({
          previousRole: "customer",
          newRole: "founder",
          method: "local_bootstrap"
        })
      ]
    );

    await client.query("COMMIT");
    transactionOpen = false;

    console.log("Founder account successfully configured.");
  } catch (error) {
    if (transactionOpen) {
      await client.query("ROLLBACK");
      transactionOpen = false;
    }

    console.error("Bootstrap failed:", error);
    process.exitCode = 1;
  } finally {
    rl.close();
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exitCode = 1;
});
