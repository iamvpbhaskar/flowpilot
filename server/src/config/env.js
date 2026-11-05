import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

const envPath = fileURLToPath(
  new URL("../../.env", import.meta.url)
);

const result = dotenv.config({ path: envPath });

if (result.error && result.error.code !== "ENOENT") {
  throw new Error(`Could not load server/.env: ${result.error.message}`);
}