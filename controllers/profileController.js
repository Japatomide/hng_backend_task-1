import axios from "axios";
import Profile from "../schema/profileSchema.js";

// ---------- Helper: Determine age group ----------
export const getAgeGroup = (age) => {
  if (age <= 12) return "child";
  if (age <= 19) return "teenager";
  if (age <= 59) return "adult";
  return "senior";
};

// ---------- Helper: Fetch and validate external APIs ----------
export const enrichProfileData = async (name) => {
  const encodedName = encodeURIComponent(name);
  const genderizeUrl = `https://api.genderize.io?name=${encodedName}`;
  const agifyUrl = `https://api.agify.io?name=${encodedName}`;
  const nationalizeUrl = `https://api.nationalize.io?name=${encodedName}`;

  try {
    const [genderizeRes, agifyRes, nationalizeRes] = await Promise.all([
      axios.get(genderizeUrl, { timeout: 5000 }),
      axios.get(agifyUrl, { timeout: 5000 }),
      axios.get(nationalizeUrl, { timeout: 5000 }),
    ]);

    const genderData = genderizeRes.data;
    const ageData = agifyRes.data;
    const nationalityData = nationalizeRes.data;

    // Validate Genderize
    if (!genderData.gender || genderData.count === 0) {
      return {
        error: {
          status: "502",
          message: "Genderize returned an invalid response",
        },
      };
    }

    // Validate Agify
    if (ageData.age === null || ageData.age === undefined) {
      return {
        error: { status: "502", message: "Agify returned an invalid response" },
      };
    }

    // Validate Nationalize
    if (!nationalityData.country || nationalityData.country.length === 0) {
      return {
        error: {
          status: "502",
          message: "Nationalize returned an invalid response",
        },
      };
    }

    // Get highest probability country
    const topCountry = nationalityData.country.sort(
      (a, b) => b.probability - a.probability,
    )[0];
    const ageValue = ageData.age;
    const ageGroup = getAgeGroup(ageValue);

    return {
      gender: genderData.gender,
      gender_probability: genderData.probability,
      sample_size: genderData.count,
      age: ageValue,
      age_group: ageGroup,
      country_id: topCountry.country_id,
      country_probability: topCountry.probability,
    };
  } catch (error) {
    return { error: { status: "502", message: "External API request failed" } };
  }
};

// ---------- POST /api/profiles ----------
export const createProfile = async (req, res) => {
  try {
    const { name } = req.body;

    // Validation
    if (name === undefined || name === null) {
      return res.status(400).json({ status: "error", message: "Missing name" });
    }
    if (typeof name !== "string") {
      return res
        .status(422)
        .json({
          status: "error",
          message: "Invalid type: name must be a string",
        });
    }
    const trimmedName = name.trim();
    if (trimmedName === "") {
      return res.status(400).json({ status: "error", message: "Empty name" });
    }

    // Idempotency check (case-insensitive)
    const existing = await Profile.findOne({
      name: { $regex: `^${trimmedName}$`, $options: "i" },
    });
    if (existing) {
      return res.status(200).json({
        status: "success",
        message: "Profile already exists",
        data: {
          id: existing._id,
          name: existing.name,
          gender: existing.gender,
          gender_probability: existing.gender_probability,
          sample_size: existing.sample_size,
          age: existing.age,
          age_group: existing.age_group,
          country_id: existing.country_id,
          country_probability: existing.country_probability,
          created_at: existing.created_at.toISOString(),
        },
      });
    }

    // Fetch external data
    const enrichment = await enrichProfileData(trimmedName);
    if (enrichment.error) {
      return res.status(502).json(enrichment.error);
    }

    // Create and save profile (UUID v7 is generated automatically in schema)
    const profile = new Profile({
      name: trimmedName,
      gender: enrichment.gender,
      gender_probability: enrichment.gender_probability,
      sample_size: enrichment.sample_size,
      age: enrichment.age,
      age_group: enrichment.age_group,
      country_id: enrichment.country_id,
      country_probability: enrichment.country_probability,
    });
    await profile.save();

    // Return success response
    return res.status(201).json({
      status: "success",
      data: {
        id: profile._id,
        name: profile.name,
        gender: profile.gender,
        gender_probability: profile.gender_probability,
        sample_size: profile.sample_size,
        age: profile.age,
        age_group: profile.age_group,
        country_id: profile.country_id,
        country_probability: profile.country_probability,
        created_at: profile.created_at.toISOString(),
      },
    });
  } catch (error) {
    console.error("POST /api/profiles error:", error);
    return res
      .status(500)
      .json({ status: "error", message: "Internal server error" });
  }
};

// ---------- GET /api/profiles/:id ----------
export const getProfileById = async (req, res) => {
  try {
    const { id } = req.params;
    const profile = await Profile.findById(id);
    if (!profile) {
      return res
        .status(404)
        .json({ status: "error", message: "Profile not found" });
    }
    return res.status(200).json({
      status: "success",
      data: {
        id: profile._id,
        name: profile.name,
        gender: profile.gender,
        gender_probability: profile.gender_probability,
        sample_size: profile.sample_size,
        age: profile.age,
        age_group: profile.age_group,
        country_id: profile.country_id,
        country_probability: profile.country_probability,
        created_at: profile.created_at.toISOString(),
      },
    });
  } catch (error) {
    console.error("GET /api/profiles/:id error:", error);
    return res
      .status(500)
      .json({ status: "error", message: "Internal server error" });
  }
};

// ---------- GET /api/profiles (with filtering) ----------
export const getProfiles = async (req, res) => {
  try {
    const { gender, country_id, age_group } = req.query;
    const filter = {};

    if (gender) filter.gender = { $regex: `^${gender}$`, $options: "i" };
    if (country_id)
      filter.country_id = { $regex: `^${country_id}$`, $options: "i" };
    if (age_group)
      filter.age_group = { $regex: `^${age_group}$`, $options: "i" };

    const profiles = await Profile.find(filter)
      .select("id name gender age age_group country_id")
      .sort({ created_at: -1 });

    return res.status(200).json({
      status: "success",
      count: profiles.length,
      data: profiles.map((p) => ({
        id: p._id,
        name: p.name,
        gender: p.gender,
        age: p.age,
        age_group: p.age_group,
        country_id: p.country_id,
      })),
    });
  } catch (error) {
    console.error("GET /api/profiles error:", error);
    return res
      .status(500)
      .json({ status: "error", message: "Internal server error" });
  }
};

// ---------- DELETE /api/profiles/:id ----------
export const deleteProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const profile = await Profile.findById(id);
    if (!profile) {
      return res
        .status(404)
        .json({ status: "error", message: "Profile not found" });
    }
    await Profile.deleteOne({ _id: id });
    return res.status(204).send();
  } catch (error) {
    console.error("DELETE /api/profiles/:id error:", error);
    return res
      .status(500)
      .json({ status: "error", message: "Internal server error" });
  }
};
