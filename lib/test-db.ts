
import pool from "./db";

async function testDatabase() {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database, NOW() AS server_time"
    );

    console.log("ALYASERI DATABASE CONNECTED");
    console.log(result.rows[0]);
  } catch (error) {
    console.error("DATABASE CONNECTION FAILED:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

testDatabase();
