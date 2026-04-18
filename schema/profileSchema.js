import mongoose from "mongoose";
import { uuidv7 } from "uuidv7";

const profileSchema = new mongoose.Schema({
  _id: { type: String, default: () => uuidv7() }, // UUID v7 as primary key
  name: { type: String, required: true },
  gender: { type: String, required: true },
  gender_probability: { type: Number, required: true },
  sample_size: { type: Number, required: true },
  age: { type: Number, required: true },
  age_group: { type: String, required: true },
  country_id: { type: String, required: true },
  country_probability: { type: Number, required: true },
  created_at: { type: Date, default: Date.now }, // stored as UTC
});

// Create a case‑insensitive index on name for idempotency lookups
profileSchema.index({ name: 1 }, { collation: { locale: "en", strength: 2 } });

const Profile = mongoose.model("Profile", profileSchema);

export default Profile;
