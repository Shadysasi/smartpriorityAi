import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/authRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();
app.use(helmet());
app.use(
  cors({
     origin: [
      "https://smartpriorityai.vercel.app",
      "http://localhost:5173",
      "http://localhost:3000"
    ],
    credentials: true
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", service: "SmartPriority AI API" }),
);
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;
