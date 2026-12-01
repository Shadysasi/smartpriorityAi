import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 5000;

try {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim().length < 32) {
    throw new Error(
      "JWT_SECRET is missing or too short. Add a secret of at least 32 characters to server/.env.",
    );
  }

  await connectDB();
  app.listen(PORT, () =>
    console.log(`SmartPriority API running on port ${PORT}`),
  );
} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exit(1);
}
