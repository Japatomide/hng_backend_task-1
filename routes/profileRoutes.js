import express from "express";
import {
  createProfile,
  getProfileById,
  getProfiles,
  deleteProfile,
} from "../controllers/profileController.js";

const router = express.Router();

router.post("/api/profiles", createProfile);
router.get("/api/profiles/:id", getProfileById);
router.get("/api/profiles", getProfiles);
router.delete("/api/profiles/:id", deleteProfile);

export default router;
