import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

async function main() {
  const rl = createInterface({ input: stdin, output: stdout });

  try {
    const answer = await rl.question("اكتب TEST123 ثم اضغط Enter: ");
    console.log("Received:", JSON.stringify(answer));
  } finally {
    rl.close();
  }
}

main().catch(console.error);
