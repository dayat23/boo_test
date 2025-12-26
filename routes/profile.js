import express from "express";
import Profile from "../models/Profile.js";

const router = express.Router();

// POST route for creating new profiles
router.post("/", async (req, res) => {
  try {
    const profile = await Profile.create(req.body);
    res.status(201).json(profile);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET route to handle profile ids in the url
router.get("/:id", async (req, res, next) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) {
      return res.status(404).send("Profile not found");
    }
    res.render('profile_template', {
      profile: profile,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET route for root path (fallback)
router.get("/", async (req, res, next) => {
  try {
    const profiles = await Profile.find().limit(1);
    if (profiles.length === 0) {
      return res.status(404).send("No profiles found");
    }
    res.render('profile_template', {
      profile: profiles[0],
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

