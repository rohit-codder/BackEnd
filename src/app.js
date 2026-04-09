import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import testRoutes from "./routes/test.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import noteRoutes from "./routes/note.routes.js";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// dirname fix (ESM)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ ROOT ROUTE (MANDATORY FOR RAILWAY)
app.get("/", (req, res) => {
  res.status(200).send("Backend is live on Railway 🚆");
});

// routes
app.use("/auth", authRoutes);
app.use("/api/test", testRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notes", noteRoutes);

export default app;
