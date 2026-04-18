import mongoose from "mongoose";

// ---------- MongoDB Connection ----------
const MONGODB_URI =
  "mongodb+srv://jaiyeolapaul68:lFsD1Qq9pu1bYHxp@testcluster.4jrei49.mongodb.net/profile?appName=TestCluster";
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));
