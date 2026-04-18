import express from "express";
import cors from "cors";
import "./config/db.js";
import profileRoutes from "./routes/profileRoutes.js";

const app = express();
const PORT = 3000;

// ---------- Middleware ----------
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(profileRoutes);

// ---------- Start Server ----------
app.listen(PORT, () => {
  console.log(`Profile Intelligence Service running on port ${PORT}`);
});
